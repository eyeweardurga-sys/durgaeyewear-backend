const express = require('express');
const router = express.Router();
const { adminOnly } = require('../middleware/adminAuth');
const User = require('../models/User');
const Order = require('../models/Order');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');
const Quote = require('../models/Quote');

// @route   GET /api/admin/stats
// @desc    Get dashboard statistics
// @access  Admin only
router.get('/stats', adminOnly, async (req, res) => {
    try {
        const totalUsers = await User.countDocuments({ role: 'user' });
        const totalOrders = await Order.countDocuments();
        const totalRevenue = await Order.aggregate([
            { $group: { _id: null, total: { $sum: '$total' } } }
        ]);

        const recentOrders = await Order.find()
            .sort({ createdAt: -1 })
            .limit(10)
            .populate('userId', 'name email');

        const topProducts = await Order.aggregate([
            { $unwind: '$items' },
            {
                $group: {
                    _id: '$items.productId',
                    name: { $first: '$items.name' },
                    totalSold: { $sum: '$items.quantity' },
                    revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } }
                }
            },
            { $sort: { totalSold: -1 } },
            { $limit: 5 }
        ]);

        res.json({
            totalUsers,
            totalOrders,
            totalRevenue: totalRevenue[0]?.total || 0,
            recentOrders,
            topProducts,
            salesData: await Order.aggregate([
                {
                    $match: {
                        createdAt: { $gte: new Date(new Date().setDate(new Date().getDate() - 7)) },
                        status: { $ne: 'cancelled' }
                    }
                },
                {
                    $group: {
                        _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
                        sales: { $sum: "$total" },
                        orders: { $sum: 1 }
                    }
                },
                { $sort: { _id: 1 } }
            ])
        });
    } catch (error) {
        console.error('Error fetching stats:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   GET /api/admin/orders
// @desc    Get all orders (paginated)
// @access  Admin only
router.get('/orders', adminOnly, async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const skip = (page - 1) * limit;

        const orders = await Order.find()
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .populate('userId', 'name email');

        if (orders.length > 0) {
            console.log('📦 Admin Orders Fetch - Latest Order Prescription:', JSON.stringify(orders[0].prescription, null, 2));
        }

        const total = await Order.countDocuments();

        res.json({
            orders,
            currentPage: page,
            totalPages: Math.ceil(total / limit),
            totalOrders: total
        });
    } catch (error) {
        console.error('Error fetching orders:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   PUT /api/admin/orders/:id/status
// @desc    Update order status
// @access  Admin only
router.put('/orders/:id/status', adminOnly, async (req, res) => {
    try {
        const { status } = req.body;
        const order = await Order.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true }
        );

        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }

        res.json({ message: 'Order status updated', order });
    } catch (error) {
        console.error('Error updating order:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   GET /api/admin/products
// @desc    Get all products
// @access  Admin only
router.get('/products', adminOnly, async (req, res) => {
    try {
        const products = await Product.find().sort({ createdAt: -1 });
        res.json(products);
    } catch (error) {
        console.error('Error fetching products:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   POST /api/admin/products
// @desc    Create new product
// @access  Admin only
router.post('/products', adminOnly, async (req, res) => {
    try {
        const { id, name, price, category, description, image, rating, reviews, inStock } = req.body;

        const product = new Product({
            id,
            name,
            price,
            category,
            description,
            image,
            rating: rating || 0,
            reviews: reviews || 0,
            inStock: inStock !== undefined ? inStock : true
        });

        await product.save();
        res.status(201).json({ message: 'Product created successfully', product });
    } catch (error) {
        console.error('Error creating product:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   PUT /api/admin/products/:id
// @desc    Update product
// @access  Admin only
router.put('/products/:id', adminOnly, async (req, res) => {
    try {
        const product = await Product.findOneAndUpdate(
            { id: req.params.id },
            req.body,
            { new: true }
        );

        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }

        res.json({ message: 'Product updated successfully', product });
    } catch (error) {
        console.error('Error updating product:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   DELETE /api/admin/products/:id
// @desc    Delete product
// @access  Admin only
router.delete('/products/:id', adminOnly, async (req, res) => {
    try {
        const product = await Product.findOneAndDelete({ id: req.params.id });

        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }

        res.json({ message: 'Product deleted successfully' });
    } catch (error) {
        console.error('Error deleting product:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   GET /api/admin/coupons
// @desc    Get all coupons
// @access  Admin only
router.get('/coupons', adminOnly, async (req, res) => {
    try {
        const coupons = await Coupon.find().sort({ createdAt: -1 });
        res.json(coupons);
    } catch (error) {
        console.error('Error fetching coupons:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   POST /api/admin/coupons
// @desc    Create new coupon
// @access  Admin only
router.post('/coupons', adminOnly, async (req, res) => {
    try {
        const coupon = new Coupon(req.body);
        await coupon.save();
        res.status(201).json({ message: 'Coupon created successfully', coupon });
    } catch (error) {
        console.error('Error creating coupon:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   PUT /api/admin/coupons/:id
// @desc    Update coupon
// @access  Admin only
router.put('/coupons/:id', adminOnly, async (req, res) => {
    try {
        const coupon = await Coupon.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true }
        );

        if (!coupon) {
            return res.status(404).json({ message: 'Coupon not found' });
        }

        res.json({ message: 'Coupon updated successfully', coupon });
    } catch (error) {
        console.error('Error updating coupon:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   DELETE /api/admin/coupons/:id
// @desc    Delete coupon
// @access  Admin only
router.delete('/coupons/:id', adminOnly, async (req, res) => {
    try {
        const coupon = await Coupon.findByIdAndDelete(req.params.id);

        if (!coupon) {
            return res.status(404).json({ message: 'Coupon not found' });
        }

        res.json({ message: 'Coupon deleted successfully' });
    } catch (error) {
        console.error('Error deleting coupon:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   GET /api/admin/commission
// @desc    Get partner commission (12% of total orders)
// @access  Admin only
router.get('/commission', adminOnly, async (req, res) => {
    try {
        const COMMISSION_RATE = 0.12; // 12%

        // Calculate total revenue (all time)
        const totalRevenueData = await Order.aggregate([
            { $match: { status: { $ne: 'cancelled' } } },
            { $group: { _id: null, total: { $sum: '$total' } } }
        ]);
        const totalRevenue = totalRevenueData[0]?.total || 0;
        const commission = totalRevenue * COMMISSION_RATE;

        // Calculate today's revenue
        const startOfToday = new Date();
        startOfToday.setHours(0, 0, 0, 0);
        const todayRevenueData = await Order.aggregate([
            {
                $match: {
                    createdAt: { $gte: startOfToday },
                    status: { $ne: 'cancelled' }
                }
            },
            { $group: { _id: null, total: { $sum: '$total' } } }
        ]);
        const todayRevenue = todayRevenueData[0]?.total || 0;
        const todayCommission = todayRevenue * COMMISSION_RATE;

        // Calculate this week's revenue
        const startOfWeek = new Date();
        startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());
        startOfWeek.setHours(0, 0, 0, 0);
        const weekRevenueData = await Order.aggregate([
            {
                $match: {
                    createdAt: { $gte: startOfWeek },
                    status: { $ne: 'cancelled' }
                }
            },
            { $group: { _id: null, total: { $sum: '$total' } } }
        ]);
        const weekRevenue = weekRevenueData[0]?.total || 0;
        const weekCommission = weekRevenue * COMMISSION_RATE;

        // Calculate this month's revenue
        const startOfMonth = new Date();
        startOfMonth.setDate(1);
        startOfMonth.setHours(0, 0, 0, 0);
        const monthRevenueData = await Order.aggregate([
            {
                $match: {
                    createdAt: { $gte: startOfMonth },
                    status: { $ne: 'cancelled' }
                }
            },
            { $group: { _id: null, total: { $sum: '$total' } } }
        ]);
        const monthRevenue = monthRevenueData[0]?.total || 0;
        const monthCommission = monthRevenue * COMMISSION_RATE;

        res.json({
            totalRevenue,
            commission,
            todayRevenue,
            todayCommission,
            weekRevenue,
            weekCommission,
            monthRevenue,
            monthCommission
        });
    } catch (error) {
        console.error('Error calculating commission:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   GET /api/admin/quotes
// @desc    Get all quotes
// @access  Admin only
router.get('/quotes', adminOnly, async (req, res) => {
    try {
        const quotes = await Quote.find().sort({ createdAt: -1 });
        res.json(quotes);
    } catch (error) {
        console.error('Error fetching quotes:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   POST /api/admin/quotes
// @desc    Create new quote
// @access  Admin only
router.post('/quotes', adminOnly, async (req, res) => {
    try {
        const quote = new Quote(req.body);
        await quote.save();
        res.status(201).json({ message: 'Quote created successfully', quote });
    } catch (error) {
        console.error('Error creating quote:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   PUT /api/admin/quotes/:id
// @desc    Update quote
// @access  Admin only
router.put('/quotes/:id', adminOnly, async (req, res) => {
    try {
        const quote = await Quote.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true }
        );

        if (!quote) {
            return res.status(404).json({ message: 'Quote not found' });
        }

        res.json({ message: 'Quote updated successfully', quote });
    } catch (error) {
        console.error('Error updating quote:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   DELETE /api/admin/quotes/:id
// @desc    Delete quote
// @access  Admin only
router.delete('/quotes/:id', adminOnly, async (req, res) => {
    try {
        const quote = await Quote.findByIdAndDelete(req.params.id);

        if (!quote) {
            return res.status(404).json({ message: 'Quote not found' });
        }

        res.json({ message: 'Quote deleted successfully' });
    } catch (error) {
        console.error('Error deleting quote:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// ============================================
// HEALTH TIPS ROUTES
// ============================================

const HealthTip = require('../models/HealthTip');

// @route   GET /api/admin/health-tips
// @desc    Get all health tips
// @access  Admin only
router.get('/health-tips', adminOnly, async (req, res) => {
    try {
        const healthTips = await HealthTip.find().sort({ order: 1, createdAt: -1 });
        res.json(healthTips);
    } catch (error) {
        console.error('Error fetching health tips:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   POST /api/admin/health-tips
// @desc    Create new health tip
// @access  Admin only
router.post('/health-tips', adminOnly, async (req, res) => {
    try {
        const healthTip = new HealthTip(req.body);
        await healthTip.save();
        res.status(201).json({ message: 'Health tip created successfully', healthTip });
    } catch (error) {
        console.error('Error creating health tip:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   PUT /api/admin/health-tips/:id
// @desc    Update health tip
// @access  Admin only
router.put('/health-tips/:id', adminOnly, async (req, res) => {
    try {
        const healthTip = await HealthTip.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true }
        );

        if (!healthTip) {
            return res.status(404).json({ message: 'Health tip not found' });
        }

        res.json({ message: 'Health tip updated successfully', healthTip });
    } catch (error) {
        console.error('Error updating health tip:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   DELETE /api/admin/health-tips/:id
// @desc    Delete health tip
// @access  Admin only
router.delete('/health-tips/:id', adminOnly, async (req, res) => {
    try {
        const healthTip = await HealthTip.findByIdAndDelete(req.params.id);

        if (!healthTip) {
            return res.status(404).json({ message: 'Health tip not found' });
        }

        res.json({ message: 'Health tip deleted successfully' });
    } catch (error) {
        console.error('Error deleting health tip:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

module.exports = router;

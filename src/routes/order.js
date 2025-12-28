const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const Order = require('../models/Order');
const { protect } = require('../middleware/auth');

// @route   GET /api/orders/products
// @desc    Get all products (PUBLIC - for frontend display)
// @access  Public
router.get('/products', async (req, res) => {
    try {
        const products = await Product.find({ inStock: true }).sort({ createdAt: -1 });
        res.json(products);
    } catch (error) {
        console.error('Error fetching products:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   POST /api/orders/calculate
// @desc    Calculate order total from cart items (SECURE - validates prices from DB)
// @access  Public
router.post('/calculate', async (req, res) => {
    try {
        const { items } = req.body;

        if (!items || !Array.isArray(items) || items.length === 0) {
            return res.status(400).json({ message: 'Cart items are required' });
        }

        let total = 0;
        const calculatedItems = [];

        // Fetch each product from database and calculate subtotals
        for (const item of items) {
            const { productId, quantity } = item;

            if (!productId || !quantity || quantity <= 0) {
                return res.status(400).json({ message: 'Invalid item data' });
            }

            // Fetch product from database (single source of truth for prices)
            const product = await Product.findOne({ id: productId });

            if (!product) {
                return res.status(404).json({
                    message: `Product not found: ${productId}`
                });
            }

            if (!product.inStock) {
                return res.status(400).json({
                    message: `Product out of stock: ${product.name}`
                });
            }

            const subtotal = product.price * quantity;
            total += subtotal;

            calculatedItems.push({
                productId: product.id,
                name: product.name,
                price: product.price,
                quantity,
                subtotal,
                image: product.image
            });
        }

        res.json({
            total,
            items: calculatedItems,
            itemCount: items.length
        });

    } catch (error) {
        console.error('Error calculating order:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

router.post('/', protect, async (req, res) => {
    try {
        const {
            items,
            subtotal,
            discount,
            total,
            couponCode,
            address,
            paymentId,
            prescription // Extract from body
        } = req.body;

        console.log('📝 Creating Order. Prescription Data:', prescription);

        if (!items || items.length === 0) {
            return res.status(400).json({ message: 'No order items' });
        }

        const order = new Order({
            userId: req.user._id,
            items,
            subtotal,
            discount,
            total,
            couponCode,
            address,
            paymentId,
            prescription: req.body.prescription, // Add prescription data
            status: 'paid' // Since we create this after Razorpay success
        });

        const createdOrder = await order.save();
        res.status(201).json(createdOrder);
    } catch (error) {
        console.error('Error creating order:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   GET /api/orders/myorders
// @desc    Get logged in user orders
// @access  Private
router.get('/myorders', protect, async (req, res) => {
    try {
        const orders = await Order.find({ userId: req.user._id }).sort({ createdAt: -1 });
        res.json(orders);
    } catch (error) {
        console.error('Error fetching user orders:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

module.exports = router;

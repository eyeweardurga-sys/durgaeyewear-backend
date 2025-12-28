const express = require('express');
const router = express.Router();
const Coupon = require('../models/Coupon');
const { protect } = require('../middleware/auth');
const { adminOnly } = require('../middleware/adminAuth');

// @route   POST /api/coupons/validate
// @desc    Validate a coupon code and calculate discount
// @access  Public
router.post('/validate', async (req, res) => {
    try {
        const { code, orderTotal } = req.body;

        if (!code || !orderTotal) {
            return res.status(400).json({
                valid: false,
                message: 'Coupon code and order total are required'
            });
        }

        // Find coupon (case-insensitive)
        const coupon = await Coupon.findOne({
            code: code.toUpperCase()
        });

        if (!coupon) {
            return res.status(404).json({
                valid: false,
                message: 'Invalid coupon code'
            });
        }

        // Check if active
        if (!coupon.isActive) {
            return res.status(400).json({
                valid: false,
                message: 'This coupon is no longer active'
            });
        }

        // Check expiration
        if (new Date() > coupon.expiresAt) {
            return res.status(400).json({
                valid: false,
                message: 'This coupon has expired'
            });
        }

        // Check usage limit
        if (coupon.usageLimit > 0 && coupon.usedCount >= coupon.usageLimit) {
            return res.status(400).json({
                valid: false,
                message: 'This coupon has reached its usage limit'
            });
        }

        // Check minimum order value
        if (orderTotal < coupon.minOrderValue) {
            return res.status(400).json({
                valid: false,
                message: `Minimum order value of ₹${coupon.minOrderValue} required`
            });
        }

        // Calculate discount
        let discount = 0;
        if (coupon.discountType === 'percentage') {
            discount = (orderTotal * coupon.discountValue) / 100;
            // Apply max discount cap if set
            if (coupon.maxDiscount && discount > coupon.maxDiscount) {
                discount = coupon.maxDiscount;
            }
        } else {
            // Fixed discount
            discount = coupon.discountValue;
        }

        // Ensure discount doesn't exceed order total
        discount = Math.min(discount, orderTotal);

        res.json({
            valid: true,
            discount: Math.round(discount),
            discountType: coupon.discountType,
            discountValue: coupon.discountValue,
            message: `Coupon applied! You saved ₹${Math.round(discount)}`
        });

    } catch (error) {
        console.error('Error validating coupon:', error);
        res.status(500).json({
            valid: false,
            message: 'Server error',
            error: error.message
        });
    }
});

// @route   POST /api/coupons/apply
// @desc    Apply coupon and increment usage count
// @access  Public
router.post('/apply', async (req, res) => {
    try {
        const { code } = req.body;

        const coupon = await Coupon.findOne({ code: code.toUpperCase() });

        if (!coupon) {
            return res.status(404).json({ message: 'Coupon not found' });
        }

        // Increment usage count
        coupon.usedCount += 1;
        await coupon.save();

        res.json({ message: 'Coupon applied successfully' });

    } catch (error) {
        console.error('Error applying coupon:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// ============================================
// ADMIN ROUTES (Protected)
// ============================================

// @route   GET /api/coupons/admin/all
// @desc    Get all coupons (admin only)
// @access  Private/Admin
router.get('/admin/all', protect, adminOnly, async (req, res) => {
    try {
        const coupons = await Coupon.find().sort({ createdAt: -1 });
        res.json(coupons);
    } catch (error) {
        console.error('Error fetching coupons:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   GET /api/coupons/admin/:id
// @desc    Get single coupon by ID (admin only)
// @access  Private/Admin
router.get('/admin/:id', protect, adminOnly, async (req, res) => {
    try {
        const coupon = await Coupon.findById(req.params.id);

        if (!coupon) {
            return res.status(404).json({ message: 'Coupon not found' });
        }

        res.json(coupon);
    } catch (error) {
        console.error('Error fetching coupon:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   POST /api/coupons/admin
// @desc    Create new coupon (admin only)
// @access  Private/Admin
router.post('/admin', protect, adminOnly, async (req, res) => {
    try {
        const {
            code,
            discountType,
            discountValue,
            minOrderValue,
            maxDiscount,
            expiresAt,
            usageLimit,
            isActive
        } = req.body;

        // Validate required fields
        if (!code || !discountType || !discountValue || !expiresAt) {
            return res.status(400).json({
                message: 'Please provide code, discountType, discountValue, and expiresAt'
            });
        }

        // Check if coupon code already exists
        const existingCoupon = await Coupon.findOne({ code: code.toUpperCase() });
        if (existingCoupon) {
            return res.status(400).json({ message: 'Coupon code already exists' });
        }

        const coupon = new Coupon({
            code: code.toUpperCase(),
            discountType,
            discountValue,
            minOrderValue: minOrderValue || 0,
            maxDiscount: maxDiscount || null,
            expiresAt,
            usageLimit: usageLimit || 0,
            isActive: isActive !== undefined ? isActive : true
        });

        await coupon.save();
        res.status(201).json(coupon);

    } catch (error) {
        console.error('Error creating coupon:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   PUT /api/coupons/admin/:id
// @desc    Update coupon (admin only)
// @access  Private/Admin
router.put('/admin/:id', protect, adminOnly, async (req, res) => {
    try {
        const {
            code,
            discountType,
            discountValue,
            minOrderValue,
            maxDiscount,
            expiresAt,
            usageLimit,
            isActive
        } = req.body;

        const coupon = await Coupon.findById(req.params.id);

        if (!coupon) {
            return res.status(404).json({ message: 'Coupon not found' });
        }

        // Check if changing code to one that already exists
        if (code && code.toUpperCase() !== coupon.code) {
            const existingCoupon = await Coupon.findOne({ code: code.toUpperCase() });
            if (existingCoupon) {
                return res.status(400).json({ message: 'Coupon code already exists' });
            }
            coupon.code = code.toUpperCase();
        }

        // Update fields
        if (discountType !== undefined) coupon.discountType = discountType;
        if (discountValue !== undefined) coupon.discountValue = discountValue;
        if (minOrderValue !== undefined) coupon.minOrderValue = minOrderValue;
        if (maxDiscount !== undefined) coupon.maxDiscount = maxDiscount;
        if (expiresAt !== undefined) coupon.expiresAt = expiresAt;
        if (usageLimit !== undefined) coupon.usageLimit = usageLimit;
        if (isActive !== undefined) coupon.isActive = isActive;

        await coupon.save();
        res.json(coupon);

    } catch (error) {
        console.error('Error updating coupon:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   DELETE /api/coupons/admin/:id
// @desc    Delete coupon (admin only)
// @access  Private/Admin
router.delete('/admin/:id', protect, adminOnly, async (req, res) => {
    try {
        const coupon = await Coupon.findById(req.params.id);

        if (!coupon) {
            return res.status(404).json({ message: 'Coupon not found' });
        }

        await Coupon.findByIdAndDelete(req.params.id);
        res.json({ message: 'Coupon deleted successfully' });

    } catch (error) {
        console.error('Error deleting coupon:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

module.exports = router;



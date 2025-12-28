const express = require('express');
const router = express.Router();
const Coupon = require('../models/Coupon');
const Quote = require('../models/Quote');
const HealthTip = require('../models/HealthTip');

// @route   GET /api/public/coupons
// @desc    Get all active coupons (public)
// @access  Public
router.get('/coupons', async (req, res) => {
    try {
        const now = new Date();
        const coupons = await Coupon.find({
            isActive: true,
            expiresAt: { $gt: now }
        })
            .select('code discountType discountValue minOrderValue maxDiscount expiresAt imageUrl')
            .sort({ createdAt: -1 })
            .limit(10);

        // Transform to match frontend interface
        const transformedCoupons = coupons.map(coupon => ({
            _id: coupon._id,
            code: coupon.code,
            discount: coupon.discountValue,
            description: coupon.discountType === 'percentage'
                ? `Get ${coupon.discountValue}% off on orders above ₹${coupon.minOrderValue}`
                : `Get ₹${coupon.discountValue} off on orders above ₹${coupon.minOrderValue}`,
            validUntil: coupon.expiresAt,
            imageUrl: coupon.imageUrl
        }));

        res.json(transformedCoupons);
    } catch (error) {
        console.error('Error fetching public coupons:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   GET /api/public/quotes
// @desc    Get all active quotes (public)
// @access  Public
router.get('/quotes', async (req, res) => {
    try {
        const quotes = await Quote.find({ isActive: true })
            .sort({ createdAt: -1 })
            .limit(10);

        res.json(quotes);
    } catch (error) {
        console.error('Error fetching public quotes:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   GET /api/public/health-tips
// @desc    Get all active health tips (public)
// @access  Public
router.get('/health-tips', async (req, res) => {
    try {
        const healthTips = await HealthTip.find({ isActive: true })
            .select('title tips icon order')
            .sort({ order: 1, createdAt: -1 });

        res.json(healthTips);
    } catch (error) {
        console.error('Error fetching public health tips:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

module.exports = router;

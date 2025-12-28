const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const User = require('../models/User');

// @route   GET api/user/profile
// @desc    Get current user profile
// @access  Private
router.get('/profile', protect, async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');
        res.json(user);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   PUT api/user/address
// @desc    Update user address
// @access  Private
router.put('/address', protect, async (req, res) => {
    const { street, city, state, zip, country, phone } = req.body;

    // Build address object
    const addressFields = {};
    if (street) addressFields.street = street;
    if (city) addressFields.city = city;
    if (state) addressFields.state = state;
    if (zip) addressFields.zip = zip;
    if (country) addressFields.country = country;
    if (phone) addressFields.phone = phone;

    try {
        let user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({ msg: 'User not found' });
        }

        user.address = addressFields;
        await user.save();

        res.json(user);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;

const express = require('express');
const router = express.Router();
const Product = require('../models/Product');

// @route   GET /api/filters
// @desc    Get dynamic filter options from existing products
// @access  Public
router.get('/', async (req, res) => {
    try {
        // Get all unique values for each filter field from products
        const products = await Product.find({});

        // Extract unique values
        const frameTypes = [...new Set(products.map(p => p.frameType).filter(Boolean))];
        const frameShapes = [...new Set(products.map(p => p.frameShape).filter(Boolean))];
        const genders = [...new Set(products.map(p => p.gender).filter(Boolean))];
        const frameMaterials = [...new Set(products.map(p => p.frameMaterial).filter(Boolean))];
        const categories = [...new Set(products.map(p => p.category).filter(Boolean))];

        res.json({
            frameTypes: frameTypes.sort(),
            frameShapes: frameShapes.sort(),
            genders: genders.sort(),
            frameMaterials: frameMaterials.sort(),
            categories: categories.sort()
        });
    } catch (error) {
        console.error('Error fetching filter options:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

module.exports = router;

const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    id: {
        type: String,
        required: true,
        unique: true
    },
    name: {
        type: String,
        required: true
    },
    price: {
        type: Number,
        required: true
    },
    image: {
        type: String,
        required: true
    },
    category: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    rating: {
        type: Number,
        default: 0
    },
    reviews: {
        type: Number,
        default: 0
    },
    inStock: {
        type: Boolean,
        default: true
    },
    // Filter fields
    frameType: {
        type: String,
        enum: ['Full Rim', 'Half Rim', 'Rimless', 'Browline'],
        default: 'Full Rim'
    },
    frameShape: {
        type: String,
        enum: ['Rectangle', 'Round', 'Aviator', 'Cat-eye', 'Square', 'Oval', 'Wayfarer', 'Geometric'],
        default: 'Rectangle'
    },
    gender: {
        type: String,
        enum: ['Men', 'Women', 'Unisex'],
        default: 'Unisex'
    },
    frameMaterial: {
        type: String,
        enum: ['Metal', 'Plastic', 'Acetate', 'Titanium', 'Wood', 'TR90'],
        default: 'Plastic'
    },
    hasLensOptions: {
        type: Boolean,
        default: false
    },
    // Lens options with pricing
    lensOptions: [{
        lensType: {
            type: String,
            required: true,
            enum: [
                'Standard Lens',
                'Anti-Glare Lens',
                'Blue Light Filter',
                'Photochromic Lens',
                'Progressive Lens',
                'Polarized Lens'
            ]
        },
        additionalPrice: {
            type: Number,
            required: true,
            default: 0
        },
        description: {
            type: String,
            default: ''
        }
    }],
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Product', productSchema);

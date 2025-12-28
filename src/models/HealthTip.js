const mongoose = require('mongoose');

const healthTipSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },
    tips: [{
        type: String,
        required: true
    }],
    icon: {
        type: String,
        default: 'eye'
    },
    isActive: {
        type: Boolean,
        default: true
    },
    order: {
        type: Number,
        default: 0
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('HealthTip', healthTipSchema);

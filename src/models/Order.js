const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    items: [{
        productId: {
            type: String,
            required: true
        },
        name: {
            type: String,
            required: true
        },
        price: {
            type: Number,
            required: true
        },
        quantity: {
            type: Number,
            required: true,
            min: 1
        },
        image: String,
        // Lens selection
        selectedLens: {
            lensType: String,
            additionalPrice: {
                type: Number,
                default: 0
            }
        }
    }],
    subtotal: {
        type: Number,
        required: true
    },
    discount: {
        type: Number,
        default: 0
    },
    total: {
        type: Number,
        required: true
    },
    couponCode: {
        type: String,
        default: null
    },
    address: {
        name: String,
        street: String,
        city: String,
        state: String,
        zip: String,
        country: String,
        phone: String
    },
    // Prescription data
    prescription: {
        prescriptionImage: { type: String, required: false },
        message: { type: String, required: false },
        leftEye: { type: Object, required: false },
        rightEye: { type: Object, required: false },
        pd: { type: String, required: false }
    },
    paymentId: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: ['pending', 'paid', 'processing', 'shipped', 'delivered', 'cancelled'],
        default: 'paid'
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Order', orderSchema);

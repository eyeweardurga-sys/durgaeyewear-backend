require('dotenv').config({ path: __dirname + '/../.env' });
const mongoose = require('mongoose');
const Coupon = require('../src/models/Coupon');

// Sample coupons
const coupons = [
    {
        code: 'WELCOME10',
        discountType: 'percentage',
        discountValue: 10,
        minOrderValue: 0,
        maxDiscount: null,
        expiresAt: new Date('2025-12-31'),
        usageLimit: 0, // Unlimited
        isActive: true
    },
    {
        code: 'SAVE500',
        discountType: 'fixed',
        discountValue: 500,
        minOrderValue: 2000,
        maxDiscount: null,
        expiresAt: new Date('2025-12-31'),
        usageLimit: 100,
        isActive: true
    },
    {
        code: 'FIRST20',
        discountType: 'percentage',
        discountValue: 20,
        minOrderValue: 1000,
        maxDiscount: 1000,
        expiresAt: new Date('2025-12-31'),
        usageLimit: 50,
        isActive: true
    },
    {
        code: 'MEGA30',
        discountType: 'percentage',
        discountValue: 30,
        minOrderValue: 5000,
        maxDiscount: 2000,
        expiresAt: new Date('2025-12-31'),
        usageLimit: 20,
        isActive: true
    },
    {
        code: 'FLAT1000',
        discountType: 'fixed',
        discountValue: 1000,
        minOrderValue: 3000,
        maxDiscount: null,
        expiresAt: new Date('2025-12-31'),
        usageLimit: 30,
        isActive: true
    }
];

const seedCoupons = async () => {
    try {
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('MongoDB Connected');

        // Clear existing coupons
        await Coupon.deleteMany({});
        console.log('Cleared existing coupons');

        // Insert coupons
        await Coupon.insertMany(coupons);
        console.log(`Seeded ${coupons.length} coupons successfully`);

        console.log('\nAvailable Coupons:');
        coupons.forEach(c => {
            const discount = c.discountType === 'percentage'
                ? `${c.discountValue}% off${c.maxDiscount ? ` (max ₹${c.maxDiscount})` : ''}`
                : `₹${c.discountValue} off`;
            const minOrder = c.minOrderValue > 0 ? ` on orders above ₹${c.minOrderValue}` : '';
            console.log(`  ${c.code}: ${discount}${minOrder}`);
        });

        process.exit(0);
    } catch (error) {
        console.error('Error seeding coupons:', error);
        process.exit(1);
    }
};

seedCoupons();

require('dotenv').config();
const mongoose = require('mongoose');
const HealthTip = require('../models/HealthTip');

const healthTips = [
    {
        title: "Daily Eye Care",
        tips: [
            "Follow the 20-20-20 rule: Every 20 minutes, look at something 20 feet away for 20 seconds",
            "Blink frequently to keep your eyes naturally moisturized",
            "Adjust screen brightness to match your surroundings",
            "Keep your screen at arm's length and slightly below eye level"
        ],
        icon: "eye",
        isActive: true,
        order: 1
    },
    {
        title: "Nutrition for Healthy Eyes",
        tips: [
            "Eat foods rich in omega-3 fatty acids like salmon and flaxseeds",
            "Include vitamin A sources like carrots, sweet potatoes, and spinach",
            "Stay hydrated by drinking at least 8 glasses of water daily",
            "Add lutein-rich foods like kale, broccoli, and eggs to your diet"
        ],
        icon: "sparkles",
        isActive: true,
        order: 2
    },
    {
        title: "Protect Your Vision",
        tips: [
            "Wear UV-blocking sunglasses when outdoors, even on cloudy days",
            "Get regular comprehensive eye exams every 1-2 years",
            "Avoid rubbing your eyes as it can cause irritation and infection",
            "Use proper lighting when reading or working to reduce eye strain"
        ],
        icon: "alert",
        isActive: true,
        order: 3
    }
];

async function seedHealthTips() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('MongoDB Connected');

        // Clear existing health tips
        await HealthTip.deleteMany({});
        console.log('Cleared existing health tips');

        // Add new health tips
        await HealthTip.insertMany(healthTips);
        console.log(`Successfully added ${healthTips.length} health tips`);

        mongoose.connection.close();
        console.log('Database connection closed');
    } catch (error) {
        console.error('Error seeding health tips:', error);
        process.exit(1);
    }
}

seedHealthTips();

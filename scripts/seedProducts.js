require('dotenv').config({ path: __dirname + '/../.env' });
const mongoose = require('mongoose');
const Product = require('../src/models/Product');

// Product data from frontend
const products = [
    {
        id: '1',
        name: 'Classic Aviator',
        price: 2500,
        category: 'sunglasses',
        image: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
        description: 'Timeless aviator sunglasses with premium UV protection',
        rating: 4.5,
        reviews: 128,
        inStock: true
    },
    {
        id: '2',
        name: 'Modern Wayfarer',
        price: 1800,
        category: 'sunglasses',
        image: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
        description: 'Contemporary wayfarer design for everyday style',
        rating: 4.3,
        reviews: 95,
        inStock: true
    },
    {
        id: '3',
        name: 'Round Metal',
        price: 3200,
        category: 'eyeglasses',
        image: 'https://images.unsplash.com/photo-1591076482161-42ce6da69f67?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
        description: 'Elegant round metal frames for a sophisticated look',
        rating: 4.7,
        reviews: 156,
        inStock: true
    },
    {
        id: '4',
        name: 'Cat Eye',
        price: 2200,
        category: 'sunglasses',
        image: 'https://images.unsplash.com/photo-1574258495973-f010dfbb5371?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
        description: 'Vintage-inspired cat eye sunglasses',
        rating: 4.4,
        reviews: 87,
        inStock: true
    },
    {
        id: '5',
        name: 'Sport Wrap',
        price: 2900,
        category: 'sunglasses',
        image: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
        description: 'High-performance wrap-around sports sunglasses',
        rating: 4.6,
        reviews: 142,
        inStock: true
    },
    {
        id: '6',
        name: 'Clubmaster',
        price: 2800,
        category: 'sunglasses',
        image: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
        description: 'Classic clubmaster style with modern updates',
        rating: 4.5,
        reviews: 112,
        inStock: true
    },
    {
        id: '7',
        name: 'Retro Round',
        price: 1800,
        category: 'eyeglasses',
        image: 'https://images.unsplash.com/photo-1574258495973-f010dfbb5371?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
        description: 'Retro round eyeglasses for a vintage vibe',
        rating: 4.2,
        reviews: 73,
        inStock: true
    },
    {
        id: '8',
        name: 'Oversized Chic',
        price: 3500,
        category: 'sunglasses',
        image: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
        description: 'Oversized frames for maximum style and coverage',
        rating: 4.8,
        reviews: 203,
        inStock: true
    }
];

const seedProducts = async () => {
    try {
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('MongoDB Connected');

        // Clear existing products
        await Product.deleteMany({});
        console.log('Cleared existing products');

        // Insert products
        await Product.insertMany(products);
        console.log(`Seeded ${products.length} products successfully`);

        process.exit(0);
    } catch (error) {
        console.error('Error seeding products:', error);
        process.exit(1);
    }
};

seedProducts();

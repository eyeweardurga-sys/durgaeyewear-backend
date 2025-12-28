const mongoose = require('mongoose');
const Product = require('./src/models/Product');
const dotenv = require('dotenv');

dotenv.config();

const defaultLensOptions = [
    {
        lensType: 'Standard Lens',
        additionalPrice: 0,
        description: 'High-quality basic lenses with UV protection'
    },
    {
        lensType: 'Anti-Glare Lens',
        additionalPrice: 500,
        description: 'Reduces reflections for clearer vision'
    },
    {
        lensType: 'Blue Light Filter',
        additionalPrice: 800,
        description: 'Protects eyes from digital screen strain'
    },
    {
        lensType: 'Photochromic Lens',
        additionalPrice: 1500,
        description: 'Automatically darkens in sunlight'
    },
    {
        lensType: 'Progressive Lens',
        additionalPrice: 2000,
        description: 'Multifocal vision for all distances'
    }
];

const updateProducts = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to DB');

        // Update all products except Contact Lenses
        const result = await Product.updateMany(
            { category: { $ne: 'Contact Lenses' } },
            { $set: { lensOptions: defaultLensOptions } }
        );

        console.log(`Successfully updated ${result.modifiedCount} products with lens options.`);

        mongoose.disconnect();
    } catch (error) {
        console.error('Error updating products:', error);
    }
};

updateProducts();

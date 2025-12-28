const mongoose = require('mongoose');
const Product = require('./src/models/Product');
const dotenv = require('dotenv');

dotenv.config();

const checkProducts = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to DB');

        const products = await Product.find({});
        console.log(`Found ${products.length} products.`);

        products.forEach(p => {
            console.log(`Product: ${p.name} (ID: ${p.id})`);
            console.log(` - Lens Options: ${p.lensOptions ? p.lensOptions.length : 0}`);
            if (p.lensOptions && p.lensOptions.length > 0) {
                console.log(`   - First option: ${p.lensOptions[0].lensType}`);
            }
        });

        mongoose.disconnect();
    } catch (error) {
        console.error('Error:', error);
    }
};

checkProducts();

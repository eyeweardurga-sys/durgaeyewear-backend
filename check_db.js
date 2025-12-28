const mongoose = require('mongoose');
const Order = require('./src/models/Order');
const dotenv = require('dotenv');

dotenv.config();

const checkLatestOrder = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to DB');

        const latestOrder = await Order.findOne().sort({ createdAt: -1 });

        if (latestOrder) {
            console.log('LATEST ORDER FOUND:');
            console.log('ID:', latestOrder._id);
            console.log('Prescription Field:', JSON.stringify(latestOrder.prescription, null, 2));
            console.log('Items:', latestOrder.items.length);
        } else {
            console.log('No orders found.');
        }

        mongoose.disconnect();
    } catch (error) {
        console.error('Error:', error);
    }
};

checkLatestOrder();

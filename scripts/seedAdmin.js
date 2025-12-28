const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../src/models/User');

dotenv.config();

const createAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('MongoDB Connected');

        const adminEmail = 'admin@durgaeyewear.com';
        const user = await User.findOne({ email: adminEmail });

        if (user) {
            console.log('Admin already exists');
        } else {
            const admin = await User.create({
                name: 'Admin User',
                email: adminEmail,
                password: 'admin123',
                role: 'admin'
            });
            console.log('Admin created:', admin.email);
        }

        process.exit();
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

createAdmin();

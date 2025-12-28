require('dotenv').config({ path: __dirname + '/../.env' });
const mongoose = require('mongoose');
const User = require('../src/models/User');

// Default admin credentials
const ADMIN_CREDENTIALS = {
    name: 'Admin',
    email: 'admin@durgaeyewear.com',
    password: 'admin123', // Change this password after first login!
    role: 'admin'
};

const createDefaultAdmin = async () => {
    try {
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('MongoDB Connected\n');

        // Check if admin already exists
        const existingAdmin = await User.findOne({ email: ADMIN_CREDENTIALS.email });

        if (existingAdmin) {
            console.log('✅ Admin user already exists!');
            console.log(`   Email: ${ADMIN_CREDENTIALS.email}`);
            console.log(`   Role: ${existingAdmin.role}`);

            if (existingAdmin.role !== 'admin') {
                existingAdmin.role = 'admin';
                await existingAdmin.save();
                console.log('   ✓ User upgraded to admin');
            }
        } else {
            // Create new admin user
            const admin = new User(ADMIN_CREDENTIALS);
            await admin.save();

            console.log('✅ Default admin user created successfully!\n');
            console.log('Admin Credentials:');
            console.log(`   Email: ${ADMIN_CREDENTIALS.email}`);
            console.log(`   Password: ${ADMIN_CREDENTIALS.password}`);
            console.log('\n⚠️  IMPORTANT: Change the password after first login!');
        }

        process.exit(0);
    } catch (error) {
        console.error('\n❌ Error creating admin:', error.message);
        process.exit(1);
    }
};

createDefaultAdmin();

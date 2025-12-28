require('dotenv').config({ path: __dirname + '/../.env' });
const mongoose = require('mongoose');
const User = require('../src/models/User');
const readline = require('readline');

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

const question = (query) => new Promise((resolve) => rl.question(query, resolve));

const createAdmin = async () => {
    try {
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('MongoDB Connected\n');

        // Get admin details
        console.log('=== Create Admin User ===\n');
        const name = await question('Enter admin name: ');
        const email = await question('Enter admin email: ');
        const password = await question('Enter admin password: ');

        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            if (existingUser.role === 'admin') {
                console.log('\n❌ This email already has admin privileges!');
            } else {
                // Upgrade existing user to admin
                existingUser.role = 'admin';
                await existingUser.save();
                console.log('\n✅ Existing user upgraded to admin successfully!');
            }
        } else {
            // Create new admin user
            const admin = new User({
                name,
                email,
                password,
                role: 'admin'
            });

            await admin.save();
            console.log('\n✅ Admin user created successfully!');
        }

        console.log('\nAdmin Details:');
        console.log(`  Name: ${name}`);
        console.log(`  Email: ${email}`);
        console.log(`  Role: admin`);

        rl.close();
        process.exit(0);
    } catch (error) {
        console.error('\n❌ Error creating admin:', error.message);
        rl.close();
        process.exit(1);
    }
};

createAdmin();

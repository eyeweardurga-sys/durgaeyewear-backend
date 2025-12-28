const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
    let token;

    // Check for token in x-auth-token header or Authorization header
    if (req.headers['x-auth-token']) {
        token = req.headers['x-auth-token'];
    } else if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
        return res.status(401).json({ message: 'Not authorized, no token' });
    }

    try {
        // Verify token
        if (!process.env.JWT_SECRET) {
            console.error('FATAL: JWT_SECRET is not defined in environment!');
        }
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        console.log('Token verified, decoded:', decoded);

        // Get user from token
        req.user = await User.findById(decoded.id).select('-password');
        console.log('User found from token:', req.user ? req.user.email : 'No user');

        next();
    } catch (error) {
        console.error('Token verification failed:', error.message);
        res.status(401).json({ message: 'Not authorized, token failed' });
    }
};

module.exports = { protect };

const { protect } = require('./auth');

// Middleware to check if user is admin
const adminOnly = async (req, res, next) => {
    // First check if user is authenticated
    await protect(req, res, async () => {
        // Check if user has admin role
        console.log('Checking admin role for user:', req.user ? req.user.role : 'No user');
        if (req.user && req.user.role === 'admin') {
            next();
        } else {
            console.warn('Access denied: User must be admin, but is:', req.user ? req.user.role : 'unknown');
            res.status(403).json({
                message: `Access denied. Required: admin, Current: ${req.user ? req.user.role : 'none'}`
            });
        }
    });
};

module.exports = { adminOnly };

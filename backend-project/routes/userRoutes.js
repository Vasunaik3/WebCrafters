const express = require('express');
const { registerUser, loginUser, getUserProfile, forgotPassword, resetPassword } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// Register route
router.post('/api/users/register', registerUser);

// Login route
router.post('/api/users/login', loginUser);

// Forgot password route
router.post('/api/users/forgot-password', forgotPassword);

// Reset password route
router.post('/api/users/reset-password', resetPassword);

// Get user profile (protected route)
router.get('/api/users/profile', protect, getUserProfile);

module.exports = router;

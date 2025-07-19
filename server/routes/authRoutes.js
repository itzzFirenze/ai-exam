// server/routes/authRoutes.js
const express = require('express');
const {
    registerStudent,
    registerTeacher,
    loginUser,
    getUserProfile,
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware'); // Import protect middleware

const router = express.Router();

// Public routes for registration and login
router.post('/register/student', registerStudent);
router.post('/register/teacher', registerTeacher);
router.post('/login', loginUser);

// Private route for fetching user profile
router.get('/profile', protect, getUserProfile); // Protected route

module.exports = router;
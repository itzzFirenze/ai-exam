const express = require('express');
const {
   registerStudent,
   registerTeacher,
   loginUser,
   getUserProfile,
   updateProfile,
   forgotPassword,
   resetPassword
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// Public routes for registration and login
router.post('/register/student', registerStudent);
router.post('/register/teacher', registerTeacher);
router.post('/login', loginUser);

router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);

// Private route for fetching user profile
router.get('/profile', protect, getUserProfile);
router.put('/profile', protect, updateProfile);

module.exports = router;
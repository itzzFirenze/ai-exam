// server/routes/userRoutes.js
const express = require('express');
const {
    getAllUsers,
    getUserById,
    verifyTeacher,
    deleteUser,
} = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

const router = express.Router();

// All routes in this file require authentication and Admin role
router.use(protect); // All routes after this require a valid token
router.use(authorizeRoles('admin')); // All routes after this require 'admin' role

// Admin user management routes
router.get('/', getAllUsers); // GET all users
router.get('/:id', getUserById); // GET a single user by ID
router.put('/verify-teacher/:id', verifyTeacher); // PUT to verify a teacher
router.delete('/:id', deleteUser); // DELETE a user by ID

module.exports = router;
const express = require('express');
const {
   getAllUsers,
   getUserById,
   verifyTeacher,
   deleteUser,
   getAdminStats,
   getAllTeachers
} = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(protect);
router.use(authorizeRoles('admin'));
router.get('/teachers', getAllTeachers);
router.get('/stats', getAdminStats);
router.get('/', getAllUsers); // GET all users
router.get('/:id', getUserById); // GET a single user by ID
router.put('/verify-teacher/:id', verifyTeacher); // PUT to verify a teacher
router.delete('/:id', deleteUser); // DELETE a user by ID

module.exports = router;
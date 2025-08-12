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
router.get('/', getAllUsers);
router.get('/:id', getUserById);
router.put('/verify-teacher/:id', verifyTeacher);
router.delete('/:id', deleteUser);

module.exports = router;
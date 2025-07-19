// server/routes/courseSubjectRoutes.js
const express = require('express');
const {
    createCourse,
    getAllCourses,
    getCourseById,
    updateCourse,
    deleteCourse,
    createSubject,
    getAllSubjects,
    getSubjectById,
    updateSubject,
    deleteSubject,
    assignTeacherToSubject,
    removeTeacherFromSubject,
} = require('../controllers/courseSubjectController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

const router = express.Router();

// --- Course Routes ---
// Public GET routes for courses (can be accessed by all logged-in users, useful for student registration form)
router.route('/courses').get(protect, getAllCourses);
router.route('/courses/:id').get(protect, getCourseById);

// Admin-only routes for courses (CRUD)
router.route('/courses').post(protect, authorizeRoles('admin'), createCourse);
router.route('/courses/:id')
    .put(protect, authorizeRoles('admin'), updateCourse)
    .delete(protect, authorizeRoles('admin'), deleteCourse);


// --- Subject Routes ---
// Public GET routes for subjects (can be accessed by all logged-in users)
router.route('/subjects').get(protect, getAllSubjects);
router.route('/subjects/:id').get(protect, getSubjectById);

// Admin-only routes for subjects (CRUD)
router.route('/subjects').post(protect, authorizeRoles('admin'), createSubject);
router.route('/subjects/:id')
    .put(protect, authorizeRoles('admin'), updateSubject)
    .delete(protect, authorizeRoles('admin'), deleteSubject);

// Admin-only routes for assigning/removing teachers to subjects
router.put('/subjects/:id/assign-teacher', protect, authorizeRoles('admin'), assignTeacherToSubject);
router.put('/subjects/:id/remove-teacher', protect, authorizeRoles('admin'), removeTeacherFromSubject);


module.exports = router;
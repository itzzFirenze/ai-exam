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
   getStudentSubjects,
   getAvailableSubjects,
   updateStudentSubjects
} = require('../controllers/courseSubjectController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

const router = express.Router();

// Public GET routes for courses
router.route('/courses').get(getAllCourses);
router.route('/courses/:id').get(protect, getCourseById);

// Admin-only routes for courses
router.route('/courses').post(protect, authorizeRoles('admin'), createCourse);
router.route('/courses/:id')
   .put(protect, authorizeRoles('admin'), updateCourse)
   .delete(protect, authorizeRoles('admin'), deleteCourse);

// STUDENT-SPECIFIC SUBJECT ROUTES
router.get('/students/subjects', protect, authorizeRoles('student'), getStudentSubjects);
router.get('/students/subjects/available', protect, authorizeRoles('student'), getAvailableSubjects);
router.put('/students/subjects', protect, authorizeRoles('student'), updateStudentSubjects);


// Public GET routes for subjects
router.route('/subjects').get(protect, getAllSubjects);
router.route('/subjects/:id').get(protect, getSubjectById);

// Admin-only routes for subjects
router.route('/subjects').post(protect, authorizeRoles('admin'), createSubject);
router.route('/subjects/:id')
   .put(protect, authorizeRoles('admin'), updateSubject)
   .delete(protect, authorizeRoles('admin'), deleteSubject);

// Admin-only routes for assigning/removing teachers to subjects
router.put('/subjects/:id/assign-teacher', protect, authorizeRoles('admin'), assignTeacherToSubject);
router.put('/subjects/:id/remove-teacher', protect, authorizeRoles('admin'), removeTeacherFromSubject);

module.exports = router;
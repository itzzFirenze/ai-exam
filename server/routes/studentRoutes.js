const express = require('express');
const {
    getAllocatedExams,
    getExamForStudent,
    submitExamAttempt,
    getStudentResults,
    getStudentResultById,
    applyForRevaluation
} = require('../controllers/studentController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

const router = express.Router();

// --- All routes in this file require authentication and Student role ---
router.use(protect); // All routes after this require a valid token
router.use(authorizeRoles('student')); // All routes after this require 'student' role

// Student's specific exam routes
router.get('/exams', getAllocatedExams); // GET all exams allocated to the student
router.get('/exams/:examId', getExamForStudent); // GET a specific exam for the student to take
router.post('/exams/:examId/submit', submitExamAttempt); // POST student's exam attempt
router.get('/results', getStudentResults); // GET all past exam results
router.get('/results/:attemptId', getStudentResultById); // GET details of a specific exam result
router.post('/results/:attemptId/revaluate', applyForRevaluation); // POST to apply for revaluation


module.exports = router;
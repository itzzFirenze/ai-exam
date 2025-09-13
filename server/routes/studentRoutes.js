const express = require('express');
const {
   getAllocatedExams,
   getExamForStudent,
   submitExamAttempt,
   getStudentResults,
   getStudentResultById,
   applyForRevaluation,
   getStudentStats,
   getMyRevaluations
} = require('../controllers/studentController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(protect);
router.use(authorizeRoles('student'));

router.get('/stats', getStudentStats);
router.get('/exams', getAllocatedExams);
router.get('/exams/:examId', getExamForStudent);
router.post('/exams/:examId/submit', submitExamAttempt);
router.get('/results', getStudentResults);
router.get('/results/:attemptId', getStudentResultById);
router.post('/results/:attemptId/revaluate', applyForRevaluation);
router.get('/revaluations', getMyRevaluations);

module.exports = router;
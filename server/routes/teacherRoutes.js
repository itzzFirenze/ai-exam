const express = require('express');
const multer = require('multer');
const path = require('path');
const {
   uploadNotesAndGenerateQuestions,
   getTeacherQuestionSets,
   getQuestionSetById,
   updateQuestionInSet,
   deleteQuestionFromSet,
   createExam,
   deleteExam,
   getRevaluationRequestsForTeacher,
   reviewStudentRevaluation,
   listMyExams,
   getAllStudentProfiles,
   deleteQuestionSet,
   publishExam,
   updateExam,
   getTeacherStats,
   listExamAttemptsByExam,
   listAllExamAttemptsForTeacher,
   createQuestionInSet
} = require('../controllers/teacherController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

const router = express.Router();

const storage = multer.diskStorage({
   destination: (req, file, cb) => {
      const uploadDir = path.join(__dirname, '..', 'uploads');
      require('fs').mkdirSync(uploadDir, { recursive: true });
      cb(null, uploadDir);
   },
   filename: (req, file, cb) => {
      cb(null, `${file.originalname.split('.')[0]}-${Date.now()}${path.extname(file.originalname)}`);
   },
});

const upload = multer({
   storage: storage,
   fileFilter: (req, file, cb) => {
      if (file.mimetype === 'application/pdf') {
         cb(null, true);
      } else {
         cb(new Error('Only PDF files are allowed!'), false);
      }
   },
   limits: {
      fileSize: 1024 * 1024 * 5
   }
});


router.use(protect);
router.use(authorizeRoles('teacher'));

router.post(
   '/subjects/:subjectId/generate-questions',
   upload.single('pdfNotes'),
   uploadNotesAndGenerateQuestions
);

router.get('/students/all-profiles', getAllStudentProfiles);
router.get('/stats', getTeacherStats);
router.get('/question-sets', getTeacherQuestionSets);
router.get('/question-sets/:setId', getQuestionSetById);
router.delete('/question-sets/:setId', deleteQuestionSet);
router.put('/question-sets/:setId/questions/:questionId', updateQuestionInSet);
router.post('/question-sets/:setId/questions', createQuestionInSet);
router.delete('/question-sets/:setId/questions/:questionId', deleteQuestionFromSet);
router.post('/exams', createExam);
router.get('/my-exams', listMyExams);
router.put('/exams/:id', updateExam);
router.delete('/exams/:examId', deleteExam);
router.put('/exams/:id/publish', publishExam);
router.get('/revaluations', getRevaluationRequestsForTeacher);
router.put('/revaluations/:revaluationId/review', reviewStudentRevaluation);
router.get('/exams/:examId/attempts', listExamAttemptsByExam);
router.get('/results', listAllExamAttemptsForTeacher);

module.exports = router;
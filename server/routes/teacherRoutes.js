const express = require('express');
const multer = require('multer'); // For file uploads
const path = require('path'); // Node.js built-in for path manipulation
const {
   uploadNotesAndGenerateQuestions,
   getTeacherQuestionSets,
   getQuestionSetById,
   updateQuestionInSet,
   deleteQuestionFromSet,
   createExam,
   getRevaluationRequestsForTeacher,
   reviewStudentRevaluation
} = require('../controllers/teacherController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

const router = express.Router();

// --- Multer setup for PDF uploads ---
const storage = multer.diskStorage({
   destination: (req, file, cb) => {
      // Create 'uploads' directory if it doesn't exist
      const uploadDir = path.join(__dirname, '..', 'uploads');
      require('fs').mkdirSync(uploadDir, { recursive: true });
      cb(null, uploadDir);
   },
   filename: (req, file, cb) => {
      // Naming convention: originalname-timestamp.ext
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
      fileSize: 1024 * 1024 * 5 // 5 MB file size limit (adjust as needed)
   }
});

// --- All routes in this file require authentication and Teacher role ---
router.use(protect); // All routes after this require a valid token
router.use(authorizeRoles('teacher')); // All routes after this require 'teacher' role

// Teacher's specific routes
router.post(
   '/subjects/:subjectId/generate-questions',
   upload.single('pdfNotes'), // 'pdfNotes' is the field name in the form/request body
   uploadNotesAndGenerateQuestions
);
router.get('/question-sets', getTeacherQuestionSets);
router.get('/question-sets/:setId', getQuestionSetById);
router.put('/question-sets/:setId/questions/:questionId', updateQuestionInSet);
router.delete('/question-sets/:setId/questions/:questionId', deleteQuestionFromSet);
router.post('/exams', createExam);
router.get('/revaluations', getRevaluationRequestsForTeacher); // GET all relevant revaluation requests
router.put('/revaluations/:revaluationId/review', reviewStudentRevaluation); // PUT to review a specific revaluation request



module.exports = router;
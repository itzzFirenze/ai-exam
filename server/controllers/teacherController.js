const Subject = require('../models/Subject');
const Question = require('../models/Question');
const QuestionSet = require('../models/QuestionSet');
const Student = require('../models/Student');
const Exam = require('../models/Exam');
const ExamAttempt = require('../models/ExamAttempt');
const Revaluation = require('../models/Revaluation');
const { extractTextFromPdf } = require('../services/ocrService'); // Will create this
const { generateQuestionsAI } = require('../services/questionGenerationService'); // Will create this
const { get } = require('http');

// @desc    Upload notes and generate questions for a subject module
// @route   POST /api/teachers/subjects/:subjectId/generate-questions
// @access  Private/Teacher
const uploadNotesAndGenerateQuestions = async (req, res) => {
   // req.file will be available here due to multer middleware
   // req.user will be available due to protect middleware (this is the User document)

   if (!req.file) {
      return res.status(400).json({ message: 'No PDF file uploaded.' });
   }

   const { subjectId } = req.params;
   const { moduleName, numberOfQuestions } = req.body; // Teacher defines module name and 'n' questions

   if (!moduleName || !numberOfQuestions) {
      return res.status(400).json({ message: 'Module name and number of questions are required.' });
   }

   if (isNaN(numberOfQuestions) || numberOfQuestions <= 0) {
      return res.status(400).json({ message: 'Number of questions must be a positive number.' });
   }

   try {
      // 1. Verify Teacher is assigned to this Subject
      const subject = await Subject.findById(subjectId).populate('assignedTeachers');

      if (!subject) {
         return res.status(404).json({ message: 'Subject not found.' });
      }

      // Check if the logged-in teacher (req.user.profile which is teacher profile _id) is assigned to this subject
      const isAssigned = subject.assignedTeachers.some(
         (assignedTeacher) => assignedTeacher._id.toString() === req.user.profile._id.toString()
      );

      if (!isAssigned) {
         return res.status(403).json({ message: 'You are not authorized to manage this subject.' });
      }

      // 2. Extract Text from PDF using OCR Service
      const pdfPath = req.file.path; // Path where multer saved the PDF
      const extractedText = await extractTextFromPdf(pdfPath);

      if (!extractedText || extractedText.trim().length === 0) {
         return res.status(400).json({ message: 'Could not extract readable text from the PDF. Please ensure it is not an image-only PDF.' });
      }

      // 3. Generate Questions using AI Service
      // This is the core AI call. We send the extracted text and desired number of questions.
      const aiGeneratedQuestions = await generateQuestionsAI(extractedText, numberOfQuestions);

      if (!aiGeneratedQuestions || aiGeneratedQuestions.length === 0) {
         return res.status(500).json({ message: 'AI failed to generate questions from the provided text. Please try different notes or adjust prompt parameters.' });
      }

      // 4. Save Questions and Create QuestionSet
      const questionIds = [];
      for (const qData of aiGeneratedQuestions) {
         const newQuestion = await Question.create({
            text: qData.question,
            options: qData.options,
            correctAnswer: qData.correctAnswer,
            difficulty: qData.difficulty || 'medium', // AI can suggest difficulty or default
         });
         questionIds.push(newQuestion._id);
      }

      const questionSet = await QuestionSet.create({
         name: `${moduleName} - Set ${Date.now()}`, // Unique name for the set
         subject: subjectId,
         teacher: req.user.profile._id, // The teacher's profile ID
         totalQuestions: questionIds.length,
         questions: questionIds,
         sourceDocumentName: req.file.originalname, // Store original file name for reference
         // You might store a snippet of extractedText or a hash of it here for debugging/auditing
         // extractedTextSnippet: extractedText.substring(0, 500) + '...',
         // aiModelUsed: 'Gemini Pro 1.5', // Example
         // aiGenerationParameters: JSON.stringify({ prompt: '...', numQuestions: numberOfQuestions }), // Example
      });

      res.status(201).json({
         message: 'Questions generated and saved successfully.',
         questionSet,
         generatedQuestionsCount: questionIds.length,
      });

   } catch (error) {
      console.error('Error during question generation:', error);
      // Multer stores files temporarily, consider adding cleanup for failed uploads if necessary
      // fs.unlinkSync(pdfPath); // Example cleanup

      if (error.name === 'CastError') {
         return res.status(400).json({ message: 'Invalid subject ID format.' });
      }
      res.status(500).json({ message: 'Server error generating questions.' });
   } finally {
      // Ensure the uploaded file is deleted from the server after processing
      if (req.file && req.file.path) {
         const fs = require('fs'); // Require fs here if not already at top
         fs.unlink(req.file.path, (err) => {
            if (err) console.error('Failed to delete temporary file:', err);
         });
      }
   }
};

// @desc    Get all question sets created by the logged-in teacher for their subjects
// @route   GET /api/teachers/question-sets
// @access  Private/Teacher
const getTeacherQuestionSets = async (req, res) => {
   try {
      const teacherId = req.user.profile._id; // Get teacher's profile ID

      const questionSets = await QuestionSet.find({ teacher: teacherId })
         .populate('subject', 'name code') // Populate subject details
         .populate('questions'); // Populate the actual questions

      res.status(200).json(questionSets);
   } catch (error) {
      console.error('Error fetching teacher question sets:', error);
      res.status(500).json({ message: 'Server error fetching question sets.' });
   }
};

// @desc    Get a specific question set by ID (Teacher only, if they own it)
// @route   GET /api/teachers/question-sets/:setId
// @access  Private/Teacher
const getQuestionSetById = async (req, res) => {
   try {
      const { setId } = req.params;
      const teacherId = req.user.profile._id;

      const questionSet = await QuestionSet.findOne({ _id: setId, teacher: teacherId })
         .populate('subject', 'name code')
         .populate('questions');

      if (!questionSet) {
         return res.status(404).json({ message: 'Question set not found or you do not have access.' });
      }

      res.status(200).json(questionSet);
   } catch (error) {
      console.error('Error fetching specific question set:', error);
      if (error.name === 'CastError') {
         return res.status(400).json({ message: 'Invalid question set ID format.' });
      }
      res.status(500).json({ message: 'Server error fetching question set.' });
   }
};

// @desc    Update a specific question in a question set (Teacher only)
// @route   PUT /api/teachers/question-sets/:setId/questions/:questionId
// @access  Private/Teacher
const updateQuestionInSet = async (req, res) => {
   const { setId, questionId } = req.params;
   const { text, options, correctAnswer, difficulty } = req.body;
   const teacherId = req.user.profile._id;

   try {
      // First, verify the teacher owns the question set
      const questionSet = await QuestionSet.findOne({ _id: setId, teacher: teacherId });
      if (!questionSet) {
         return res.status(404).json({ message: 'Question set not found or you do not have access.' });
      }

      // Ensure the questionId exists within this questionSet
      if (!questionSet.questions.includes(questionId)) {
         return res.status(400).json({ message: 'Question does not belong to this question set.' });
      }

      // Find and update the actual Question document
      const question = await Question.findById(questionId);
      if (!question) {
         return res.status(404).json({ message: 'Question not found.' });
      }

      question.text = text || question.text;
      question.options = options || question.options;
      question.correctAnswer = correctAnswer || question.correctAnswer;
      question.difficulty = difficulty || question.difficulty;

      await question.save();

      // Mark the question set as modified by teacher
      questionSet.isModifiedByTeacher = true;
      await questionSet.save();

      res.status(200).json({ message: 'Question updated successfully.', question });

   } catch (error) {
      console.error('Error updating question in set:', error);
      if (error.name === 'CastError') {
         return res.status(400).json({ message: 'Invalid ID format.' });
      }
      res.status(500).json({ message: 'Server error updating question.' });
   }
};

// @desc    Delete a question from a question set (Teacher only)
// @route   DELETE /api/teachers/question-sets/:setId/questions/:questionId
// @access  Private/Teacher
const deleteQuestionFromSet = async (req, res) => {
   const { setId, questionId } = req.params;
   const teacherId = req.user.profile._id;

   try {
      // Verify teacher owns the question set
      const questionSet = await QuestionSet.findOne({ _id: setId, teacher: teacherId });
      if (!questionSet) {
         return res.status(404).json({ message: 'Question set not found or you do not have access.' });
      }

      // Remove question reference from the question set
      const initialQuestionCount = questionSet.questions.length;
      questionSet.questions = questionSet.questions.filter(q => q.toString() !== questionId);

      if (questionSet.questions.length === initialQuestionCount) {
         return res.status(400).json({ message: 'Question not found in this set.' });
      }

      // Mark question set as modified
      questionSet.isModifiedByTeacher = true;
      questionSet.totalQuestions = questionSet.questions.length; // Update total count
      await questionSet.save();

      // Optionally: Delete the actual Question document if it's not referenced by other sets.
      // For simplicity, we'll just delete it. In a more complex system, you might check references.
      await Question.findByIdAndDelete(questionId);


      res.status(200).json({ message: 'Question removed from set and deleted successfully.' });

   } catch (error) {
      console.error('Error deleting question from set:', error);
      if (error.name === 'CastError') {
         return res.status(400).json({ message: 'Invalid ID format.' });
      }
      res.status(500).json({ message: 'Server error deleting question.' });
   }
};

// @desc    Create a new exam
// @route   POST /api/teachers/exams
// @access  Private/Teacher
const createExam = async (req, res) => {
   const {
      title,
      description,
      subjectId,        // The ID of the subject this exam is for
      questionSetId,    // The ID of the question set chosen for this exam
      durationMinutes,
      scheduledDate,
      assignedStudentIds // Array of student _id's
   } = req.body;

   const teacherProfileId = req.user.profile._id; // The logged-in teacher's profile ID

   try {
      // 1. Validate Subject and QuestionSet existence and teacher ownership/assignment
      const subject = await Subject.findById(subjectId);
      if (!subject) {
         return res.status(404).json({ message: 'Subject not found.' });
      }

      // Ensure teacher is assigned to this subject
      if (!subject.assignedTeachers.includes(teacherProfileId)) {
         return res.status(403).json({ message: 'You are not assigned to this subject.' });
      }

      const questionSet = await QuestionSet.findById(questionSetId);
      if (!questionSet) {
         return res.status(404).json({ message: 'Question set not found.' });
      }

      // Ensure question set belongs to this teacher
      if (questionSet.teacher.toString() !== teacherProfileId.toString()) {
         return res.status(403).json({ message: 'You do not own this question set.' });
      }

      // 2. Validate Assigned Students
      let assignedStudents = [];
      if (assignedStudentIds && assignedStudentIds.length > 0) {
         const students = await Student.find({ _id: { $in: assignedStudentIds } });
         if (students.length !== assignedStudentIds.length) {
            // This means some provided student IDs were not found
            return res.status(400).json({ message: 'One or more assigned student IDs are invalid.' });
         }
         assignedStudents = students.map(s => s._id); // Get ObjectIds
      } else {
         // If no specific students are assigned, you might want to assign to all students in a course/semester
         // For now, if assignedStudentIds is empty, we will create an exam with no explicitly assigned students
         // You'd handle "all students in a class" logic on the frontend by sending all relevant student IDs.
         // Or modify this to allow assigning by course/semester.
      }

      // 3. Determine maxMarks based on the question set
      // For MCQs, assume 1 mark per question
      const totalMarks = questionSet.totalQuestions;

      // 4. Create the Exam
      const exam = await Exam.create({
         title,
         description,
         subject: subjectId,
         teacher: teacherProfileId, // Teacher profile ID
         questionSet: questionSetId,
         durationMinutes,
         scheduledDate: new Date(scheduledDate), // Convert to Date object
         totalMarks,
         assignedStudents,
         status: 'published', // Default status for a newly created exam
      });

      res.status(201).json({ message: 'Exam created successfully', exam });

   } catch (error) {
      console.error('Error creating exam:', error);
      if (error.name === 'CastError') {
         return res.status(400).json({ message: 'Invalid ID format in request parameters or body.' });
      }
      res.status(500).json({ message: 'Server error creating exam.' });
   }
};

// @desc    Get all revaluation requests relevant to the logged-in teacher (for their exams)
// @route   GET /api/teachers/revaluations
// @access  Private/Teacher
const getRevaluationRequestsForTeacher = async (req, res) => {
   const teacherProfileId = req.user.profile._id;

   try {
      // Find revaluation requests where the associated exam's teacher is the logged-in teacher
      const revaluationRequests = await Revaluation.find({})
         .populate({
            path: 'examAttempt',
            populate: [
               { path: 'exam', model: 'Exam', select: 'title subject teacher totalMarks' }, // Get exam details
               { path: 'student', model: 'Student', select: 'firstName lastName registrationNo course' }, // Get student details
               { path: 'answers.question', model: 'Question', select: 'text options correctAnswer' } // Populate questions in attempt answers
            ]
         })
         .populate('requestedBy', 'email profile') // Populate the User who requested
         .sort({ requestDate: 1 }); // Sort by oldest requests first


      // Filter requests to only include those for exams created by this teacher
      const filteredRequests = revaluationRequests.filter(req =>
         req.examAttempt && req.examAttempt.exam && req.examAttempt.exam.teacher.toString() === teacherProfileId.toString()
      );


      // Only send necessary fields for overview
      const responseData = filteredRequests.map(req => ({
         _id: req._id,
         examAttemptId: req.examAttempt._id,
         examTitle: req.examAttempt.exam ? req.examAttempt.exam.title : 'N/A',
         studentName: req.examAttempt.student ? `${req.examAttempt.student.firstName} ${req.examAttempt.student.lastName}` : 'N/A',
         studentRegNo: req.examAttempt.student ? req.examAttempt.student.registrationNo : 'N/A',
         requestDescription: req.requestDescription,
         requestDate: req.requestDate,
         status: req.status,
         questionInAttemptId: req.questionInAttempt, // If specific question was requested
         originalScoreForQuestion: req.originalScoreForQuestion,
      }));


      res.status(200).json(responseData);

   } catch (error) {
      console.error('Error fetching revaluation requests for teacher:', error);
      res.status(500).json({ message: 'Server error fetching revaluation requests.' });
   }
};


// @desc    Teacher reviews and processes a revaluation request
// @route   PUT /api/teachers/revaluations/:revaluationId/review
// @access  Private/Teacher
const reviewStudentRevaluation = async (req, res) => {
   const { revaluationId } = req.params;
   const { newScore, teacherComments, status } = req.body; // newScore for specific question, or general

   const teacherProfileId = req.user.profile._id;

   try {
      const revaluationRequest = await Revaluation.findById(revaluationId)
         .populate({
            path: 'examAttempt',
            populate: {
               path: 'exam',
               model: 'Exam'
            }
         });

      if (!revaluationRequest) {
         return res.status(404).json({ message: 'Revaluation request not found.' });
      }

      // Ensure the teacher reviewing is the teacher of the exam
      if (!revaluationRequest.examAttempt || !revaluationRequest.examAttempt.exam ||
         revaluationRequest.examAttempt.exam.teacher.toString() !== teacherProfileId.toString()) {
         return res.status(403).json({ message: 'You are not authorized to review this request.' });
      }

      // Prevent review if already completed or rejected
      if (revaluationRequest.status === 'completed' || revaluationRequest.status === 'rejected') {
         return res.status(400).json({ message: 'This revaluation request has already been processed.' });
      }

      // Update revaluation request status and details
      revaluationRequest.status = status || 'in_review'; // Default to 'in_review' if not provided
      revaluationRequest.reviewedByTeacher = teacherProfileId;
      revaluationRequest.reviewDate = new Date();
      revaluationRequest.teacherComments = teacherComments;

      // If a new score is provided, update the relevant question's score in the ExamAttempt
      if (newScore !== undefined && revaluationRequest.questionInAttempt) {
         const attempt = await ExamAttempt.findById(revaluationRequest.examAttempt._id);
         if (!attempt) {
            throw new Error('Associated exam attempt not found.');
         }

         const questionAnswer = attempt.answers.find(ans =>
            ans.question.toString() === revaluationRequest.questionInAttempt.toString()
         );

         if (questionAnswer) {
            const oldScore = questionAnswer.scoreEarned;
            questionAnswer.scoreEarned = newScore;
            // Update total score of the attempt
            attempt.totalScore = attempt.totalScore - oldScore + newScore;
            revaluationRequest.finalScore = newScore; // Store final score for the question in reval request
            revaluationRequest.status = 'completed'; // Mark as completed if score is updated

            await attempt.save();
         } else {
            return res.status(400).json({ message: 'Question for revaluation not found in attempt answers.' });
         }
      } else if (status === 'completed' || status === 'rejected') {
         // If no specific score update, but status is set to completed/rejected
         revaluationRequest.status = status;
      }


      const updatedRevaluation = await revaluationRequest.save();

      res.status(200).json({
         message: `Revaluation request ${updatedRevaluation.status}.`,
         revaluation: updatedRevaluation,
      });

   } catch (error) {
      console.error('Error reviewing revaluation request:', error);
      if (error.name === 'CastError') {
         return res.status(400).json({ message: 'Invalid revaluation ID format.' });
      }
      res.status(500).json({ message: 'Server error processing revaluation request.' });
   }
};



module.exports = {
   uploadNotesAndGenerateQuestions,
   getTeacherQuestionSets,
   getQuestionSetById,
   updateQuestionInSet,
   deleteQuestionFromSet,
   createExam,
   getRevaluationRequestsForTeacher,
   reviewStudentRevaluation
};
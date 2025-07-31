const Exam = require('../models/Exam');
const Student = require('../models/Student');
const ExamAttempt = require('../models/ExamAttempt');
const Question = require('../models/Question');
const Revaluation = require('../models/Revaluation');

// @desc    Get all exams allocated to the logged-in student
// @route   GET /api/students/exams
// @access  Private/Student
const getAllocatedExams = async (req, res) => {
    const studentProfileId = req.user.profile._id; // The logged-in student's profile ID

    try {
        const exams = await Exam.find({ assignedStudents: studentProfileId })
            .populate('subject', 'name code') // Populate subject details for display
            .populate('teacher', 'firstName lastName teacherId') // Populate teacher details
            .populate('questionSet', 'totalQuestions name'); // Populate basic questionSet info

        // --- NEW/UPDATED LOGIC FOR ATTEMPT STATUS ---
        const examsWithStatus = await Promise.all(exams.map(async (exam) => {
            const attempt = await ExamAttempt.findOne({
                student: studentProfileId,
                exam: exam._id,
                status: { $in: ['completed', 'timed_out'] } // Only consider truly completed attempts
            });
            return {
                ...exam.toObject(), // Convert Mongoose document to plain object
                isAttempted: !!attempt, // True if an attempt exists, false otherwise
                attemptId: attempt ? attempt._id : null, // Include attempt ID if exists
            };
        }));

        res.status(200).json(examsWithStatus);

    } catch (error) {
        console.error('Error fetching allocated exams:', error);
        res.status(500).json({ message: 'Server error fetching allocated exams.' });
    }
};

// @desc    Get a specific exam for a student to take
// @route   GET /api/students/exams/:examId
// @access  Private/Student
const getExamForStudent = async (req, res) => {
   const { examId } = req.params;
   const studentProfileId = req.user.profile._id;

   try {
      const exam = await Exam.findById(examId)
         .populate('subject', 'name code')
         .populate('teacher', 'firstName lastName')
         .populate({
            path: 'questionSet',
            populate: {
               path: 'questions', // Populate the actual questions within the questionSet
               model: 'Question',
               select: '-correctAnswer' // IMPORTANT: Do NOT send correct answers to the student
            }
         });

      if (!exam) {
         return res.status(404).json({ message: 'Exam not found.' });
      }

      // Check if the exam is assigned to this student
      if (!exam.assignedStudents.includes(studentProfileId)) {
         return res.status(403).json({ message: 'You are not assigned to this exam.' });
      }

      // Check if the student has already attempted this exam
      const existingAttempt = await ExamAttempt.findOne({
         exam: examId,
         student: studentProfileId,
         status: { $in: ['completed', 'timed_out'] } // Already completed or timed out
      });

      if (existingAttempt) {
         return res.status(400).json({ message: 'You have already completed this exam.', attemptId: existingAttempt._id });
      }

      // Transform the exam object to match frontend expectations
      const examForFrontend = {
         _id: exam._id,
         title: exam.title,
         description: exam.description,
         subject: exam.subject,
         teacher: exam.teacher,
         duration: exam.durationMinutes, // Map durationMinutes to duration
         scheduledDate: exam.scheduledDate,
         totalMarks: exam.totalMarks,
         status: exam.status,
         // Extract questions from questionSet and put them directly on exam object
         questions: exam.questionSet?.questions || [],
         createdAt: exam.createdAt,
         updatedAt: exam.updatedAt
      };

      // Additional validation - ensure questions exist
      if (!examForFrontend.questions || examForFrontend.questions.length === 0) {
         return res.status(400).json({ 
            message: 'This exam has no questions available. Please contact your instructor.' 
         });
      }

      res.status(200).json(examForFrontend);

   } catch (error) {
      console.error('Error fetching exam for student:', error);
      if (error.name === 'CastError') {
         return res.status(400).json({ message: 'Invalid exam ID format.' });
      }
      res.status(500).json({ message: 'Server error fetching exam details.' });
   }
};


// @desc    Submit an exam attempt and get instant results
// @route   POST /api/students/exams/:examId/submit
// @access  Private/Student
const submitExamAttempt = async (req, res) => {
   const { examId } = req.params;
   const { answers } = req.body; // Expects an array of { questionId: "id", studentSelectedOption: "optionText" }
   const studentProfileId = req.user.profile._id;

   try {
      const exam = await Exam.findById(examId).populate({
         path: 'questionSet',
         populate: {
            path: 'questions',
            model: 'Question' // We need correct answers here for grading
         }
      });

      if (!exam) {
         return res.status(404).json({ message: 'Exam not found.' });
      }

      // Check if student is assigned to this exam
      if (!exam.assignedStudents.includes(studentProfileId)) {
         return res.status(403).json({ message: 'You are not assigned to this exam.' });
      }

      // Check for existing/completed attempt
      const existingAttempt = await ExamAttempt.findOne({
         exam: examId,
         student: studentProfileId,
         status: { $in: ['completed', 'timed_out'] }
      });

      if (existingAttempt) {
         return res.status(400).json({ message: 'You have already completed this exam.', attemptId: existingAttempt._id });
      }

      // Grading logic for MCQ
      let totalScore = 0;
      const gradedAnswers = [];
      const questionsMap = new Map(); // For quick lookup of correct answers

      // Populate questionsMap for efficient grading
      if (exam.questionSet && exam.questionSet.questions) {
         exam.questionSet.questions.forEach(q => {
            questionsMap.set(q._id.toString(), q);
         });
      }

      for (const studentAnswer of answers) {
         const questionDoc = questionsMap.get(studentAnswer.questionId);

         if (questionDoc) {
            const isCorrect = questionDoc.correctAnswer === studentAnswer.studentSelectedOption;
            const scoreEarned = isCorrect ? 1 : 0; // 1 mark per correct MCQ

            gradedAnswers.push({
               question: questionDoc._id,
               studentSelectedOption: studentAnswer.studentSelectedOption,
               isCorrect,
               scoreEarned,
            });
            totalScore += scoreEarned;
         } else {
            // Handle case where question ID from student's answer is invalid or not found in set
            gradedAnswers.push({
               question: studentAnswer.questionId, // Store provided ID even if invalid
               studentSelectedOption: studentAnswer.studentSelectedOption,
               isCorrect: false,
               scoreEarned: 0,
               // You might add a flag here for 'invalidQuestionId'
            });
            console.warn(`Question ID ${studentAnswer.questionId} not found in exam's question set.`);
         }
      }

      // Create new exam attempt
      const examAttempt = await ExamAttempt.create({
         exam: examId,
         student: studentProfileId,
         teacher: exam.teacher, // Take teacher ID from exam
         startTime: req.body.startTime || new Date(), // Frontend should send startTime
         endTime: new Date(), // Time of submission
         status: 'completed',
         answers: gradedAnswers,
         totalScore,
      });

      res.status(201).json({
         message: 'Exam submitted successfully.',
         totalScore: examAttempt.totalScore,
         maxScore: exam.totalMarks,
         attemptId: examAttempt._id,
         // You can include more details here, like a breakdown of correct/incorrect
      });

   } catch (error) {
      console.error('Error submitting exam attempt:', error);
      if (error.name === 'CastError') {
         return res.status(400).json({ message: 'Invalid ID format in request parameters or body.' });
      }
      res.status(500).json({ message: 'Server error submitting exam.' });
   }
};

// @desc    Get all past exam results/attempts for the logged-in student
// @route   GET /api/students/results
// @access  Private/Student
const getStudentResults = async (req, res) => {
   const studentProfileId = req.user.profile._id;

   try {
      // Find all exam attempts by this student
      // Populate exam details, subject, and basic teacher info
      const attempts = await ExamAttempt.find({ student: studentProfileId })
         .populate({
            path: 'exam',
            select: 'title description totalMarks durationMinutes subject',
            populate: {
               path: 'subject',
               select: 'name code'
            }
         })
         .populate('teacher', 'firstName lastName')
         .sort({ createdAt: -1 }); // Sort by most recent first

      // Note: The `subject` and `teacher` fields on ExamAttempt are populated if stored there.
      // If ExamAttempt only references Exam, you'd populate exam, then access exam.subject, exam.teacher.
      // My ExamAttempt model has 'exam', 'student', 'teacher'. Let's ensure 'teacher' is populated on ExamAttempt.
      // My ExamAttempt model takes `teacher: exam.teacher`. So this populate will work.

      res.status(200).json(attempts);

   } catch (error) {
      console.error('Error fetching student results:', error);
      res.status(500).json({ message: 'Server error fetching student results.' });
   }
};


// @desc    Get details of a specific exam result/attempt by ID for the logged-in student
// @route   GET /api/students/results/:attemptId
// @access  Private/Student
const getStudentResultById = async (req, res) => {
   const { attemptId } = req.params;
   const studentProfileId = req.user.profile._id;

   try {
      // Find the specific exam attempt by ID and ensure it belongs to the logged-in student
      const attempt = await ExamAttempt.findOne({ _id: attemptId, student: studentProfileId })
         .populate({
            path: 'exam',
            select: 'title description totalMarks durationMinutes scheduledDate subject',
            populate: {
               path: 'subject',
               select: 'name code'
            }
         })
         .populate('teacher', 'firstName lastName')
         .populate({
            path: 'answers.question', // Populate the actual question details within the answers array
            model: 'Question',
            // You might want to include 'correctAnswer' here for result review,
            // but be careful not to expose it before the exam is taken.
            // Since this is results, showing correctAnswer is usually acceptable.
            select: 'text options correctAnswer' // Select specific fields for the question
         });

      if (!attempt) {
         return res.status(404).json({ message: 'Exam attempt not found or you do not have access.' });
      }

      res.status(200).json(attempt);

   } catch (error) {
      console.error('Error fetching specific student result:', error);
      if (error.name === 'CastError') {
         return res.status(400).json({ message: 'Invalid attempt ID format.' });
      }
      res.status(500).json({ message: 'Server error fetching specific result.' });
   }
};


// @desc    Student applies for revaluation of a specific exam attempt
// @route   POST /api/students/results/:attemptId/revaluate
// @access  Private/Student
const applyForRevaluation = async (req, res) => {
   const { attemptId } = req.params;
   const { requestDescription, questionInAttemptId } = req.body;
   const studentProfileId = req.user.profile._id;

   if (!requestDescription || requestDescription.trim().length === 0) {
      return res.status(400).json({ message: 'Revaluation request description is required.' });
   }

   if (!questionInAttemptId) {
      return res.status(400).json({ message: 'For revaluation, please specify a question ID within the attempt to review.' });
   }

   try {
      const attempt = await ExamAttempt.findOne({ _id: attemptId, student: studentProfileId })
         .populate('answers.question');

      if (!attempt) {
         return res.status(404).json({ message: 'Exam attempt not found or you do not have access.' });
      }

      const answerForQuestion = attempt.answers.find(ans =>
         ans.question._id.toString() === questionInAttemptId.toString()
      );

      if (!answerForQuestion) {
         return res.status(400).json({ message: 'The specified question ID is not part of this exam attempt.' });
      }

      const allRevaluationsForQuestion = await Revaluation.find({
         questionInAttempt: questionInAttemptId
      });

      const allRevaluationsForStudent = await Revaluation.find({
         student: studentProfileId
      });

      const existingRevaluation = await Revaluation.findOne({
         questionInAttempt: questionInAttemptId,
         student: studentProfileId
      });


      if (existingRevaluation) {

         const statusMessages = {
            'pending': 'You have already submitted a revaluation request for this question and it is pending.',
            'in_review': 'You have already submitted a revaluation request for this question and it is currently being reviewed.',
            'completed': 'You have already submitted a revaluation request for this question and it has been completed.',
            'rejected': 'You have already submitted a revaluation request for this question and it was rejected.'
         };

         return res.status(400).json({
            message: statusMessages[existingRevaluation.status] || 'You have already submitted a revaluation request for this question.',
            currentStatus: existingRevaluation.status,
            existingRequestId: existingRevaluation._id,
            debug: {
               questionInAttemptId: questionInAttemptId,
               studentProfileId: studentProfileId.toString(),
               existingRevaluation: {
                  questionInAttempt: existingRevaluation.questionInAttempt.toString(),
                  student: existingRevaluation.student.toString()
               }
            }
         });
      }

      const revaluationData = {
         examAttempt: attempt._id,
         student: studentProfileId,
         requestedBy: req.user._id,
         requestDescription: requestDescription.trim(),
         questionInAttempt: questionInAttemptId,
         studentAnswerSelected: answerForQuestion.selectedOption || answerForQuestion.studentSelectedOption,
         originalScoreForQuestion: answerForQuestion.scoreEarned || 0,
      };

      const revaluationRequest = await Revaluation.create(revaluationData);

      const existingRevaluationsForAttempt = await Revaluation.countDocuments({
         examAttempt: attempt._id,
         student: studentProfileId
      });

      if (existingRevaluationsForAttempt === 1) {
         attempt.isRevaluationRequested = true;
         await attempt.save();
      }

      res.status(201).json({
         message: 'Revaluation request submitted successfully.',
         revaluationRequest,
      });

   } catch (error) {
      console.error('Error applying for revaluation:', error);

      if (error.code === 11000) {
         return res.status(400).json({
            message: 'You have already submitted a revaluation request for this question.',
            debug: {
               error: error.message,
               keyPattern: error.keyPattern,
               keyValue: error.keyValue
            }
         });
      }

      if (error.name === 'CastError') {
         return res.status(400).json({ message: 'Invalid attempt ID or question ID format.' });
      }

      res.status(500).json({ message: 'Server error submitting revaluation request.' });
   }
};

// Additional helper function to get all revaluations for an exam attempt
const getRevaluationsForAttempt = async (req, res) => {
   const { attemptId } = req.params;
   const studentProfileId = req.user.profile._id;

   try {
      const revaluations = await Revaluation.find({
         examAttempt: attemptId,
         student: studentProfileId
      }).populate('questionInAttempt').sort({ requestDate: -1 });

      res.status(200).json({
         message: 'Revaluations retrieved successfully.',
         revaluations,
         count: revaluations.length
      });

   } catch (error) {
      console.error('Error getting revaluations for attempt:', error);
      res.status(500).json({ message: 'Server error retrieving revaluations.' });
   }
};



module.exports = {
   getAllocatedExams,
   getExamForStudent,
   submitExamAttempt,
   getStudentResults,
   getStudentResultById,
   applyForRevaluation,
   getRevaluationsForAttempt
};
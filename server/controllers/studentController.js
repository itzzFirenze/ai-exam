const Exam = require('../models/Exam');
const Student = require('../models/Student'); // Although Student model is not directly used for query here, good to have it imported.
const ExamAttempt = require('../models/ExamAttempt');
const Question = require('../models/Question');
const Revaluation = require('../models/Revaluation');

// @desc    Get all exams allocated to the logged-in student
// @route   GET /api/students/exams
// @access  Private/Student
const getAllocatedExams = async (req, res) => {
   const studentProfileId = req.user.profile._id; // The logged-in student's profile ID

   try {
      // Find exams where the student's ID is in the assignedStudents array
      // Filter by scheduledDate (e.g., only show upcoming or active exams)
      // For now, let's just find all assigned exams regardless of date
      const exams = await Exam.find({ assignedStudents: studentProfileId })
         .populate('subject', 'name code') // Populate subject details for display
         .populate('teacher', 'firstName lastName teacherId') // Populate teacher details
         .populate('questionSet', 'totalQuestions name'); // Populate basic questionSet info

      res.status(200).json(exams);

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

      // You might want to add checks for scheduled date/time and exam status ('active') here
      // For now, we proceed if assigned and not completed.

      res.status(200).json(exam);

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
    const { requestDescription, questionInAttemptId } = req.body; // No studentAnswerSelected here yet!
    const studentProfileId = req.user.profile._id;

    if (!requestDescription || requestDescription.trim().length === 0) {
        return res.status(400).json({ message: 'Revaluation request description is required.' });
    }

    try {
        // 1. Find the exam attempt and ensure it belongs to the student
        const attempt = await ExamAttempt.findOne({ _id: attemptId, student: studentProfileId });

        if (!attempt) {
            return res.status(404).json({ message: 'Exam attempt not found or you do not have access.' });
        }

        // 2. Check if a revaluation is already pending or completed for this attempt
        const existingRevaluation = await Revaluation.findOne({ examAttempt: attemptId });

        if (existingRevaluation) {
            if (existingRevaluation.status === 'pending' || existingRevaluation.status === 'in_review') {
                return res.status(400).json({ message: 'A revaluation request is already pending or in review for this attempt.' });
            } else if (existingRevaluation.status === 'completed') {
                return res.status(400).json({ message: 'This attempt has already been revaluated.' });
            }
        }

        let targetQuestionId = null;
        let studentAnswerForReval = ''; // Initialize variable for the student's answer

        if (questionInAttemptId) {
            const answerForQuestion = attempt.answers.find(ans => ans.question.toString() === questionInAttemptId);
            if (!answerForQuestion) {
                return res.status(400).json({ message: 'The specified question ID is not part of this exam attempt.' });
            }
            targetQuestionId = questionInAttemptId;
            studentAnswerForReval = answerForQuestion.studentSelectedOption; // Get the student's original answer
        } else {
            // If no specific question is provided, and `studentAnswerSelected` is required by schema,
            // we'll have a problem. For now, let's assume revaluation is always per-question,
            // or the frontend always sends at least the first question's answer if it's overall.
            // Or you could make studentAnswerSelected optional in schema if no questionInAttemptId.
            // For simplicity here, if no specific question, we'll mark the overall first question's answer.
            // A better approach might be to make studentAnswerSelected not required if questionInAttemptId is null.
            // Let's ensure studentAnswerSelected is passed for the specific question.
            return res.status(400).json({ message: 'For revaluation, please specify a question ID within the attempt to review.' });
            // Alternatively, remove required from studentAnswerSelected in the model if reval can be general.
            // For now, let's assume it MUST be per question.
        }

        // 3. Create the Revaluation request
        const revaluationRequest = await Revaluation.create({
            examAttempt: attempt._id,
            student: studentProfileId,
            requestedBy: req.user._id,
            requestDescription,
            questionInAttempt: targetQuestionId,
            studentAnswerSelected: studentAnswerForReval, // <--- PASS THE STUDENT'S ORIGINAL ANSWER HERE
            originalScoreForQuestion: targetQuestionId ? (attempt.answers.find(ans => ans.question.toString() === targetQuestionId)?.scoreEarned || 0) : undefined,
        });

        // 4. Update the ExamAttempt to mark that revaluation is requested
        attempt.isRevaluationRequested = true;
        attempt.revaluationRequest = revaluationRequest._id;
        await attempt.save();

        res.status(201).json({
            message: 'Revaluation request submitted successfully.',
            revaluationRequest,
        });

    } catch (error) {
        console.error('Error applying for revaluation:', error);
        if (error.name === 'CastError') {
            return res.status(400).json({ message: 'Invalid attempt ID or question ID format.' });
        }
        res.status(500).json({ message: 'Server error submitting revaluation request.' });
    }
};


// Export all functions
module.exports = {
   getAllocatedExams,
   getExamForStudent,
   submitExamAttempt,
   getStudentResults,
   getStudentResultById,
   applyForRevaluation
};
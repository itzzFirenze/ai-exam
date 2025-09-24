const Exam = require('../models/Exam');
const Student = require('../models/Student');
const ExamAttempt = require('../models/ExamAttempt');
const Question = require('../models/Question');
const Revaluation = require('../models/Revaluation');


// @desc    Get all exams allocated to the logged-in student
// @route   GET /api/students/exams
// @access  Private/Student
const getAllocatedExams = async (req, res) => {
   const studentProfileId = req.user.profile._id;

   try {
      const exams = await Exam.find({ assignedStudents: studentProfileId, status: { $ne: 'draft' } })
         .populate('subject', 'name code')
         .populate('teacher', 'firstName lastName teacherId')
         .populate('questionSet', 'totalQuestions name')
         .sort({ createdAt: -1 });

      const examsWithStatus = await Promise.all(exams.map(async (exam) => {
         const attempt = await ExamAttempt.findOne({
            student: studentProfileId,
            exam: exam._id,
            status: { $in: ['completed', 'timed_out'] }
         });
         return {
            ...exam.toObject(),
            isAttempted: !!attempt,
            attemptId: attempt ? attempt._id : null,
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
               path: 'questions',
               model: 'Question',
               select: '-correctAnswer'
            }
         });

      if (!exam) {
         return res.status(404).json({ message: 'Exam not found.' });
      }

      if (!exam.assignedStudents.includes(studentProfileId)) {
         return res.status(403).json({ message: 'You are not assigned to this exam.' });
      }

      const existingAttempt = await ExamAttempt.findOne({
         exam: examId,
         student: studentProfileId,
         status: { $in: ['completed', 'timed_out'] }
      });

      if (existingAttempt) {
         return res.status(400).json({ message: 'You have already completed this exam.', attemptId: existingAttempt._id });
      }

      const examForFrontend = {
         _id: exam._id,
         title: exam.title,
         description: exam.description,
         subject: exam.subject,
         teacher: exam.teacher,
         duration: exam.durationMinutes,
         scheduledDate: exam.scheduledDate,
         totalMarks: exam.totalMarks,
         status: exam.status,
         questions: exam.questionSet?.questions || [],
         createdAt: exam.createdAt,
         updatedAt: exam.updatedAt
      };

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
   const { answers } = req.body;
   const studentProfileId = req.user.profile._id;

   try {
      const exam = await Exam.findById(examId).populate({
         path: 'questionSet',
         populate: {
            path: 'questions',
            model: 'Question'
         }
      });

      if (!exam) {
         return res.status(404).json({ message: 'Exam not found.' });
      }

      if (!exam.assignedStudents.includes(studentProfileId)) {
         return res.status(403).json({ message: 'You are not assigned to this exam.' });
      }

      const existingAttempt = await ExamAttempt.findOne({
         exam: examId,
         student: studentProfileId,
         status: { $in: ['completed', 'timed_out'] }
      });

      if (existingAttempt) {
         return res.status(400).json({ message: 'You have already completed this exam.', attemptId: existingAttempt._id });
      }

      let totalScore = 0;
      const gradedAnswers = [];
      const questionsMap = new Map();

      if (exam.questionSet && exam.questionSet.questions) {
         exam.questionSet.questions.forEach(q => {
            questionsMap.set(q._id.toString(), q);
         });
      }

      for (const studentAnswer of answers) {
         const questionDoc = questionsMap.get(studentAnswer.questionId);

         if (questionDoc) {
            const isCorrect = questionDoc.correctAnswer === studentAnswer.studentSelectedOption;
            const scoreEarned = isCorrect ? 1 : 0;

            gradedAnswers.push({
               question: questionDoc._id,
               studentSelectedOption: studentAnswer.studentSelectedOption,
               isCorrect,
               scoreEarned,
            });
            totalScore += scoreEarned;
         } else {
            gradedAnswers.push({
               question: studentAnswer.questionId,
               studentSelectedOption: studentAnswer.studentSelectedOption,
               isCorrect: false,
               scoreEarned: 0,
            });
            console.warn(`Question ID ${studentAnswer.questionId} not found in exam's question set.`);
         }
      }

      const examAttempt = await ExamAttempt.create({
         exam: examId,
         student: studentProfileId,
         teacher: exam.teacher,
         startTime: req.body.startTime || new Date(),
         endTime: new Date(),
         status: 'completed',
         answers: gradedAnswers,
         totalScore,
      });

      res.status(201).json({
         message: 'Exam submitted successfully.',
         totalScore: examAttempt.totalScore,
         maxScore: exam.totalMarks,
         attemptId: examAttempt._id,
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
         .sort({ createdAt: -1 });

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
            path: 'answers.question',
            model: 'Question',
            select: 'text options correctAnswer'
         });

      if (!attempt) {
         return res.status(404).json({ message: 'Exam attempt not found or you do not have access.' });
      }

      // Fetch revaluations for this attempt
      const revaluations = await Revaluation.find({
         examAttempt: attemptId,
         student: studentProfileId
      }).select('questionInAttempt status requestDate reviewDate finalScoreForQuestion teacherComments');

      // Create a map for quick lookup of revaluations by questionInAttempt
      const revaluationMap = {};
      revaluations.forEach(reval => {
         revaluationMap[reval.questionInAttempt.toString()] = {
            status: reval.status,
            requestDate: reval.requestDate,
            reviewDate: reval.reviewDate,
            finalScoreForQuestion: reval.finalScoreForQuestion,
            teacherComments: reval.teacherComments
         };
      });

      // Add revaluation info to the attempt object
      const attemptWithRevaluations = attempt.toObject();
      attemptWithRevaluations.revaluations = revaluationMap;

      res.status(200).json(attemptWithRevaluations);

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
         examAttempt: attemptId,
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

// @desc    Get all revaluation requests for the logged-in student
// @route   GET /api/students/revaluations
// @access  Private/Student
const getMyRevaluations = async (req, res) => {
   const studentProfileId = req.user.profile._id;

   try {
      const revaluations = await Revaluation.find({ student: studentProfileId })
         .populate({
            path: 'examAttempt',
            select: 'answers exam',
            populate: [
               {
                  path: 'exam',
                  select: 'title subject',
                  populate: {
                     path: 'subject',
                     select: 'name code'
                  }
               },
               {
                  path: 'answers.question',
                  model: 'Question',
                  select: 'text correctAnswer'
               }
            ]
         })
         .populate({
            path: 'questionInAttempt',
            model: 'Question',
            select: 'text correctAnswer'
         })
         .sort({ requestDate: -1 });

      const formattedRevaluations = revaluations.map(reval => {
         const examAttempt = reval.examAttempt;
         const studentAnswer = examAttempt?.answers?.find(
            ans => ans.question._id.toString() === reval.questionInAttempt._id.toString()
         );

         return {
            _id: reval._id,
            status: reval.status,
            requestDate: reval.requestDate,
            reviewDate: reval.reviewDate,
            requestDescription: reval.requestDescription,
            teacherComments: reval.teacherComments,
            finalScoreForQuestion: reval.finalScoreForQuestion,
            questionText: reval.questionInAttempt?.text,
            studentAnswer: studentAnswer?.studentSelectedOption || '[No Answer]',
            correctAnswer: reval.questionInAttempt?.correctAnswer,
            examAttempt: {
               _id: examAttempt._id,
               exam: {
                  title: examAttempt.exam?.title,
                  subject: {
                     name: examAttempt.exam?.subject?.name,
                     code: examAttempt.exam?.subject?.code
                  }
               }
            }
         };
      });

      res.status(200).json(formattedRevaluations);

   } catch (error) {
      console.error('Error fetching student revaluations:', error);
      res.status(500).json({ message: 'Server error fetching revaluations.' });
   }
};

// @desc    Get student dashboard statistics
// @route   GET /api/student/stats
// @access  Private/Student
const getStudentStats = async (req, res) => {
   try {
      const student = await Student.findOne({ user: req.user.id });

      if (!student) {
         return res.status(404).json({ message: 'Student profile not found' });
      }

      const studentId = student._id;

      const totalSubjects = student.enrolledSubjects.length;

      const upcomingExams = await Exam.countDocuments({
         assignedStudents: { $in: [studentId] },
         status: 'active',
         scheduledDate: { $gt: new Date() }
      });

      const completedExams = await ExamAttempt.countDocuments({
         student: studentId,
         status: 'completed'
      });

      const totalResults = await ExamAttempt.countDocuments({
         student: studentId,
         status: { $in: ['completed', 'timed_out'] }
      });

      const ongoingExams = await ExamAttempt.countDocuments({
         student: studentId,
         status: 'started'
      });

      const pendingRevaluations = await Revaluation.countDocuments({
         student: studentId,
         status: 'pending'
      });

      const totalExamsAssigned = await Exam.countDocuments({
         assignedStudents: { $in: [studentId] }
      });

      const averageScoreData = await ExamAttempt.aggregate([
         {
            $match: {
               student: studentId,
               status: { $in: ['completed', 'timed_out'] },
               totalScore: { $exists: true }
            }
         },
         { $group: { _id: null, avgScore: { $avg: "$totalScore" } } }
      ]);
      const averageScore = averageScoreData.length > 0 ? Math.round(averageScoreData[0].avgScore * 100) / 100 : 0;

      res.json({
         totalSubjects,
         upcomingExams,
         completedExams,
         totalResults,
         ongoingExams,
         pendingRevaluations,
         totalExamsAssigned,
         averageScore,
      });
   } catch (error) {
      console.error('Error fetching student stats:', error);
      res.status(500).json({
         message: 'Server error while fetching student statistics',
         error: error.message
      });
   }
};


module.exports = {
   getAllocatedExams,
   getExamForStudent,
   submitExamAttempt,
   getStudentResults,
   getStudentResultById,
   applyForRevaluation,
   getRevaluationsForAttempt,
   getStudentStats,
   getMyRevaluations
};
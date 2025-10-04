const Subject = require('../models/Subject');
const Question = require('../models/Question');
const QuestionSet = require('../models/QuestionSet');
const Student = require('../models/Student');
const Exam = require('../models/Exam');
const Teacher = require('../models/Teacher');
const ExamAttempt = require('../models/ExamAttempt');
const Revaluation = require('../models/Revaluation');
const { extractTextFromPdf } = require('../services/ocrService');
const { generateQuestionsAI } = require('../services/questionGenerationService');
const { get } = require('http');

// @desc    Upload notes and generate questions for a subject module
// @route   POST /api/teachers/subjects/:subjectId/generate-questions
// @access  Private/Teacher
const uploadNotesAndGenerateQuestions = async (req, res) => {

   if (!req.file) {
      return res.status(400).json({ message: 'No PDF file uploaded.' });
   }

   const { subjectId } = req.params;
   const { moduleName, numberOfQuestions } = req.body;

   if (!moduleName || !numberOfQuestions) {
      return res.status(400).json({ message: 'Module name and number of questions are required.' });
   }

   if (isNaN(numberOfQuestions) || numberOfQuestions <= 0) {
      return res.status(400).json({ message: 'Number of questions must be a positive number.' });
   }

   try {
      const subject = await Subject.findById(subjectId).populate('assignedTeachers');

      if (!subject) {
         return res.status(404).json({ message: 'Subject not found.' });
      }

      const isAssigned = subject.assignedTeachers.some(
         (assignedTeacher) => assignedTeacher._id.toString() === req.user.profile._id.toString()
      );

      if (!isAssigned) {
         return res.status(403).json({ message: 'You are not authorized to manage this subject.' });
      }

      const pdfPath = req.file.path;
      const extractedText = await extractTextFromPdf(pdfPath);

      if (!extractedText || extractedText.trim().length === 0) {
         return res.status(400).json({ message: 'Could not extract readable text from the PDF. Please ensure it is not an image-only PDF.' });
      }

      const aiGeneratedQuestions = await generateQuestionsAI(extractedText, numberOfQuestions);

      if (!aiGeneratedQuestions || aiGeneratedQuestions.length === 0) {
         return res.status(500).json({ message: 'AI failed to generate questions from the provided text. Please try different notes or adjust prompt parameters.' });
      }

      const questionIds = [];
      for (const qData of aiGeneratedQuestions) {
         const newQuestion = await Question.create({
            text: qData.question,
            options: qData.options,
            correctAnswer: qData.correctAnswer,
            difficulty: qData.difficulty || 'medium',
         });
         questionIds.push(newQuestion._id);
      }

      const questionSet = await QuestionSet.create({
         name: `${moduleName} - Set ${Date.now()}`,
         subject: subjectId,
         teacher: req.user.profile._id,
         totalQuestions: questionIds.length,
         questions: questionIds,
         sourceDocumentName: req.file.originalname,
      });

      res.status(201).json({
         message: 'Questions generated and saved successfully.',
         questionSet,
         generatedQuestionsCount: questionIds.length,
      });

   } catch (error) {
      console.error('Error during question generation:', error);

      if (error.name === 'CastError') {
         return res.status(400).json({ message: 'Invalid subject ID format.' });
      }
      res.status(500).json({ message: 'Server error generating questions.' });
   } finally {
      if (req.file && req.file.path) {
         const fs = require('fs');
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
      const teacherId = req.user.profile._id;
      const questionSets = await QuestionSet.find({ teacher: teacherId })
         .populate('subject', 'name code')
         .lean();

      const questionSetsWithUsageData = await Promise.all(
         questionSets.map(async (set) => {
            const isUsed = await Exam.exists({ questionSet: set._id });
            return {
               ...set,
               isUsedInExam: !!isUsed,
            };
         })
      );

      res.status(200).json(questionSetsWithUsageData);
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
      const questionSet = await QuestionSet.findOne({ _id: setId, teacher: teacherId });
      if (!questionSet) {
         return res.status(404).json({ message: 'Question set not found or you do not have access.' });
      }

      if (!questionSet.questions.includes(questionId)) {
         return res.status(400).json({ message: 'Question does not belong to this question set.' });
      }

      const question = await Question.findById(questionId);
      if (!question) {
         return res.status(404).json({ message: 'Question not found.' });
      }

      question.text = text || question.text;
      question.options = options || question.options;
      question.correctAnswer = correctAnswer || question.correctAnswer;
      question.difficulty = difficulty || question.difficulty;

      await question.save();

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

// @desc    Create a new question in a question set (Teacher only)
// @route   POST /api/teachers/question-sets/:setId/questions
// @access  Private/Teacher
const createQuestionInSet = async (req, res) => {
   const { setId } = req.params;
   const { text, options, correctAnswer, difficulty } = req.body;
   const teacherId = req.user.profile._id;

   try {
      const questionSet = await QuestionSet.findOne({ _id: setId, teacher: teacherId });
      if (!questionSet) {
         return res.status(404).json({ message: 'Question set not found or you do not have access.' });
      }

      const newQuestion = await Question.create({
         text,
         options,
         correctAnswer,
         difficulty: difficulty || 'medium',
      });

      questionSet.questions.push(newQuestion._id);
      questionSet.totalQuestions = questionSet.questions.length;
      questionSet.isModifiedByTeacher = true;
      await questionSet.save();

      res.status(201).json({
         message: 'Question created successfully.',
         question: newQuestion
      });

   } catch (error) {
      console.error('Error creating question in set:', error);
      if (error.name === 'CastError') {
         return res.status(400).json({ message: 'Invalid ID format.' });
      }
      res.status(500).json({ message: 'Server error creating question.' });
   }
};

// @desc    Delete a question from a question set (Teacher only)
// @route   DELETE /api/teachers/question-sets/:setId/questions/:questionId
// @access  Private/Teacher
const deleteQuestionFromSet = async (req, res) => {
   const { setId, questionId } = req.params;
   const teacherId = req.user.profile._id;

   try {
      const questionSet = await QuestionSet.findOne({ _id: setId, teacher: teacherId });
      if (!questionSet) {
         return res.status(404).json({ message: 'Question set not found or you do not have access.' });
      }

      const initialQuestionCount = questionSet.questions.length;
      questionSet.questions = questionSet.questions.filter(q => q.toString() !== questionId);

      if (questionSet.questions.length === initialQuestionCount) {
         return res.status(400).json({ message: 'Question not found in this set.' });
      }

      questionSet.isModifiedByTeacher = true;
      questionSet.totalQuestions = questionSet.questions.length;
      await questionSet.save();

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
      subjectId,
      questionSetId,
      durationMinutes,
      scheduledDate,
      assignedStudentIds
   } = req.body;

   const teacherProfileId = req.user.profile._id;

   try {

      const subject = await Subject.findById(subjectId);
      if (!subject) {
         return res.status(404).json({ message: 'Subject not found.' });
      }

      if (!subject.assignedTeachers.includes(teacherProfileId)) {
         return res.status(403).json({ message: 'You are not assigned to this subject.' });
      }

      const questionSet = await QuestionSet.findById(questionSetId);
      if (!questionSet) {
         return res.status(404).json({ message: 'Question set not found.' });
      }

      if (questionSet.teacher.toString() !== teacherProfileId.toString()) {
         return res.status(403).json({ message: 'You do not own this question set.' });
      }

      let assignedStudents = [];
      if (assignedStudentIds && assignedStudentIds.length > 0) {
         const students = await Student.find({ _id: { $in: assignedStudentIds } });
         if (students.length !== assignedStudentIds.length) {
            return res.status(400).json({ message: 'One or more assigned student IDs are invalid.' });
         }
         assignedStudents = students.map(s => s._id);
      } else {
      }

      const totalMarks = questionSet.totalQuestions;

      const exam = await Exam.create({
         title,
         description,
         subject: subjectId,
         teacher: teacherProfileId,
         questionSet: questionSetId,
         durationMinutes,
         scheduledDate: new Date(scheduledDate),
         totalMarks,
         assignedStudents,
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
      const revaluationRequests = await Revaluation.find({})
         .populate({
            path: 'examAttempt',
            populate: [
               { path: 'exam', model: 'Exam', select: 'title subject teacher totalMarks' },
               { path: 'student', model: 'Student', select: 'firstName lastName registrationNo course' }
            ]
         })
         .populate('requestedBy', 'email profile')
         .populate({
            path: 'questionInAttempt',
            model: 'Question',
            select: 'text options correctAnswer'
         })
         .populate('student', 'firstName lastName registrationNo')
         .sort({ requestDate: -1 });

      const filteredRequests = revaluationRequests.filter(req => {
         const examTeacherId = req.examAttempt?.exam?.teacher?.toString();
         const isRelevant = examTeacherId === teacherProfileId.toString();

         return isRelevant;
      });

      const responseData = filteredRequests.map(req => {
         let questionText = 'Question text not available';
         let correctAnswer = 'Not available';

         if (req.questionInAttempt?.text) {
            questionText = req.questionInAttempt.text;
         }

         if (req.questionInAttempt?.correctAnswer) {
            correctAnswer = req.questionInAttempt.correctAnswer;
         }

         return {
            _id: req._id,
            examAttemptId: req.examAttempt?._id,
            examTitle: req.examAttempt?.exam?.title || 'N/A',
            studentName: req.student ? `${req.student.firstName} ${req.student.lastName}` :
               (req.examAttempt?.student ? `${req.examAttempt.student.firstName} ${req.examAttempt.student.lastName}` : 'N/A'),
            studentRegNo: req.student?.registrationNo || req.examAttempt?.student?.registrationNo || 'N/A',
            questionText: questionText,
            correctAnswer: correctAnswer,
            studentAnswerSelected: req.studentAnswerSelected || 'N/A',
            requestDescription: req.requestDescription,
            requestDate: req.requestDate,
            status: req.status,
            questionInAttemptId: req.questionInAttempt?._id,
            originalScoreForQuestion: req.originalScoreForQuestion,
            teacherComments: req.teacherComments || '',
         };
      });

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
   const { newScore, teacherComments, status } = req.body;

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

      if (!revaluationRequest.examAttempt || !revaluationRequest.examAttempt.exam ||
         revaluationRequest.examAttempt.exam.teacher.toString() !== teacherProfileId.toString()) {
         return res.status(403).json({ message: 'You are not authorized to review this request.' });
      }

      if (revaluationRequest.status === 'completed' || revaluationRequest.status === 'rejected') {
         return res.status(400).json({ message: 'This revaluation request has already been processed.' });
      }

      revaluationRequest.reviewedByTeacher = teacherProfileId;
      revaluationRequest.reviewDate = new Date();
      revaluationRequest.teacherComments = teacherComments;

      if (status === 'rejected') {
         revaluationRequest.status = 'rejected';
      } else if (status === 'completed') {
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
               attempt.totalScore = attempt.totalScore - oldScore + newScore;
               revaluationRequest.finalScoreForQuestion = newScore;

               await attempt.save();
            } else {
               return res.status(400).json({ message: 'Question for revaluation not found in attempt answers.' });
            }
         }
         revaluationRequest.status = 'completed';
      } else {
         revaluationRequest.status = status || 'in_review';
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

// @desc    Get all exams created by the logged-in teacher
// @route   GET /api/teachers/my-exams
// @access  Private/Teacher
const listMyExams = async (req, res) => {
   const teacherProfileId = req.user.profile._id;

   try {
      const exams = await Exam.find({ teacher: teacherProfileId })
         .populate({
            path: 'subject',
            populate: {
               path: 'course'
            }
         })
         .populate('questionSet', 'name totalQuestions')
         .populate({
            path: 'assignedStudents',
            model: 'Student',
            select: 'firstName lastName registrationNo'
         })
         .sort({ createdAt: -1 });

      const now = new Date();
      const updatedExams = [];

      for (const exam of exams) {
         const examEndTime = new Date(exam.scheduledDate.getTime() + exam.durationMinutes * 60000);

         if (exam.status === 'published' && now >= exam.scheduledDate) {
            exam.status = 'active';
            await exam.save();
         }
         else if (exam.status === 'active' && now >= examEndTime) {
            exam.status = 'completed';
            await exam.save();
         }

         updatedExams.push(exam);
      }

      res.status(200).json(updatedExams);

   } catch (error) {
      console.error("Error fetching teacher's exams:", error);
      res.status(500).json({ message: 'Server error fetching your exams.' });
   }
};

// @desc    Get all student profiles for exam assignment
// @route   GET /api/teachers/students/all-profiles
// @access  Private/Teacher
const getAllStudentProfiles = async (req, res) => {
   try {
      const students = await Student.find({})
         .select('firstName lastName registrationNo email course year enrolledSubjects')
         .populate('enrolledSubjects', '_id name code')
         .sort({ firstName: 1 });

      res.status(200).json(students);
   } catch (error) {
      console.error('Error fetching student profiles:', error);
      res.status(500).json({ message: 'Server error fetching student profiles.' });
   }
};

// @desc    Delete an exam created by the logged-in teacher
// @route   DELETE /api/teachers/exams/:examId
// @access  Private/Teacher
const deleteExam = async (req, res) => {
   const { examId } = req.params;
   const teacherProfileId = req.user.profile._id;

   try {
      const exam = await Exam.findById(examId);

      if (!exam) {
         return res.status(404).json({ message: 'Exam not found.' });
      }

      if (exam.teacher.toString() !== teacherProfileId.toString()) {
         return res.status(403).json({ message: 'You can only delete your own exams.' });
      }

      await Exam.findByIdAndDelete(examId);

      res.status(200).json({
         message: 'Exam deleted successfully.',
         deletedExamId: examId
      });

   } catch (error) {
      console.error('Error deleting exam:', error);
      res.status(500).json({ message: 'Server error deleting exam.' });
   }
};

// @desc    Delete a question set created by the logged-in teacher
// @route   DELETE /api/teachers/question-sets/:setId
// @access  Private/Teacher
const deleteQuestionSet = async (req, res) => {
   try {
      const teacherId = req.user.profile._id;
      const { setId } = req.params;

      const questionSet = await QuestionSet.findById(setId);

      if (!questionSet) {
         return res.status(404).json({ message: 'Question set not found' });
      }

      if (questionSet.teacher.toString() !== teacherId.toString()) {
         return res.status(403).json({ message: 'Not authorized to delete this question set' });
      }

      const activeExams = await Exam.find({
         questionSet: setId,
         status: { $in: ['scheduled', 'active'] }
      });

      if (activeExams.length > 0) {
         return res.status(400).json({
            message: 'Cannot delete question set. It is being used in active or scheduled exams.'
         });
      }

      if (questionSet.questions && questionSet.questions.length > 0) {
         await Question.deleteMany({ _id: { $in: questionSet.questions } });
      }

      await QuestionSet.findByIdAndDelete(setId);

      res.status(200).json({
         message: 'Question set and associated questions deleted successfully'
      });

   } catch (error) {
      console.error('Error deleting question set:', error);
      res.status(500).json({ message: 'Server error occurred while deleting question set' });
   }
};

// @desc    Publish an exam
// @route   PUT /api/teachers/exams/:id/publish
// @access  Private/Teacher
const publishExam = async (req, res) => {
   try {
      const examId = req.params.id;
      const teacherProfileId = req.user.profile._id;

      const exam = await Exam.findById(examId);

      if (!exam) {
         return res.status(404).json({ message: 'Exam not found.' });
      }

      if (exam.teacher.toString() !== teacherProfileId.toString()) {
         return res.status(403).json({ message: 'Not authorized to publish this exam. You do not own it.' });
      }

      if (exam.status !== 'draft') {
         return res.status(400).json({ message: `Exam is already ${exam.status}. Only draft exams can be published.` });
      }

      exam.status = 'published';

      const updatedExam = await exam.save();

      res.status(200).json({
         message: 'Exam published successfully',
         exam: updatedExam
      });

   } catch (error) {
      console.error('Error publishing exam:', error);

      if (error.name === 'CastError') {
         return res.status(400).json({ message: 'Invalid exam ID format.' });
      }

      res.status(500).json({ message: 'Server error publishing exam.' });
   }
};

// @desc    Update an exam
// @route   PUT /api/teachers/exams/:examId
// @access  Private/Teacher
const updateExam = async (req, res) => {
   try {
      const { id } = req.params;
      const {
         title,
         description,
         subjectId,
         questionSetId,
         durationMinutes,
         scheduledDate,
         assignedStudentIds
      } = req.body;

      const teacherProfileId = req.user.profile._id;

      const exam = await Exam.findById(id);

      if (!exam) {
         return res.status(404).json({ message: 'Exam not found' });
      }

      if (exam.teacher.toString() !== teacherProfileId.toString()) {
         return res.status(403).json({ message: 'Not authorized to update this exam' });
      }

      if (exam.status === 'completed') {
         return res.status(400).json({
            message: 'Completed exams cannot be edited'
         });
      }

      if (exam.status !== 'draft') {
         // For non-draft exams, only update assigned students
         let assignedStudents = [];
         if (assignedStudentIds && assignedStudentIds.length > 0) {
            const students = await Student.find({ _id: { $in: assignedStudentIds } });
            if (students.length !== assignedStudentIds.length) {
               return res.status(400).json({ message: 'One or more assigned student IDs are invalid.' });
            }
            assignedStudents = students.map(s => s._id);
         }

         const updatedExam = await Exam.findByIdAndUpdate(
            id,
            { assignedStudents },
            { new: true, runValidators: true }
         ).populate('subject')
            .populate('questionSet')
            .populate('assignedStudents', 'firstName lastName registrationNo email');

         return res.json({
            success: true,
            message: 'Exam updated successfully',
            exam: updatedExam
         });
      }

      // For draft exams, validate and update all fields
      const subject = await Subject.findById(subjectId);
      if (!subject) {
         return res.status(404).json({ message: 'Subject not found.' });
      }

      if (!subject.assignedTeachers.includes(teacherProfileId)) {
         return res.status(403).json({ message: 'You are not assigned to this subject.' });
      }

      const questionSet = await QuestionSet.findById(questionSetId);
      if (!questionSet) {
         return res.status(404).json({ message: 'Question set not found.' });
      }

      if (questionSet.teacher.toString() !== teacherProfileId.toString()) {
         return res.status(403).json({ message: 'You do not own this question set.' });
      }

      let assignedStudents = [];
      if (assignedStudentIds && assignedStudentIds.length > 0) {
         const students = await Student.find({ _id: { $in: assignedStudentIds } });
         if (students.length !== assignedStudentIds.length) {
            return res.status(400).json({ message: 'One or more assigned student IDs are invalid.' });
         }
         assignedStudents = students.map(s => s._id);
      }

      const totalMarks = questionSet.totalQuestions;

      const updatedExam = await Exam.findByIdAndUpdate(
         id,
         {
            title,
            description,
            subject: subjectId,
            questionSet: questionSetId,
            durationMinutes,
            scheduledDate: new Date(scheduledDate),
            totalMarks,
            assignedStudents
         },
         {
            new: true,
            runValidators: true
         }
      ).populate('subject')
         .populate('questionSet')
         .populate('assignedStudents', 'firstName lastName registrationNo email');

      res.json({
         success: true,
         message: 'Exam updated successfully',
         exam: updatedExam
      });

   } catch (error) {
      console.error('Update exam error:', error);
      if (error.name === 'CastError') {
         return res.status(400).json({ message: 'Invalid ID format in request parameters or body.' });
      }
      res.status(500).json({
         message: 'Server error while updating exam',
         error: error.message
      });
   }
};

// @desc    Get teacher dashboard statistics
// @route   GET /api/teacher/stats
// @access  Private/Teacher
const getTeacherStats = async (req, res) => {
   try {
      const teacher = await Teacher.findOne({ user: req.user.id });

      if (!teacher) {
         return res.status(404).json({ message: 'Teacher profile not found' });
      }

      const teacherId = teacher._id;

      const totalQuestions = await QuestionSet.aggregate([
         { $match: { teacher: teacherId } },
         { $group: { _id: null, total: { $sum: "$totalQuestions" } } }
      ]);
      const totalQuestionsCount = totalQuestions.length > 0 ? totalQuestions[0].total : 0;

      const activeExams = await Exam.countDocuments({
         teacher: teacherId,
         status: 'active'
      });

      const pendingRevaluations = await Revaluation.countDocuments({
         reviewedByTeacher: teacherId,
         status: 'pending'
      });

      const mySubjects = await Subject.countDocuments({
         assignedTeachers: { $in: [teacherId] }
      });

      const totalExams = await Exam.countDocuments({ teacher: teacherId });

      const completedExams = await Exam.countDocuments({
         teacher: teacherId,
         status: 'completed'
      });

      const publishedExams = await Exam.countDocuments({
         teacher: teacherId,
         status: 'published'
      });

      const draftExams = await Exam.countDocuments({
         teacher: teacherId,
         status: 'draft'
      });

      const totalQuestionSets = await QuestionSet.countDocuments({ teacher: teacherId });

      const totalStudentsAssigned = await Exam.aggregate([
         { $match: { teacher: teacherId } },
         { $unwind: "$assignedStudents" },
         { $group: { _id: "$assignedStudents" } },
         { $count: "total" }
      ]);
      const studentsCount = totalStudentsAssigned.length > 0 ? totalStudentsAssigned[0].total : 0;

      res.json({
         totalQuestions: totalQuestionsCount,
         activeExams,
         pendingRevaluations,
         mySubjects,
         totalExams,
         completedExams,
         publishedExams,
         draftExams,
         totalQuestionSets,
         totalStudentsAssigned: studentsCount,
      });
   } catch (error) {
      console.error('Error fetching teacher stats:', error);
      res.status(500).json({
         message: 'Server error while fetching teacher statistics',
         error: error.message
      });
   }
};

// @desc    Get all exam attempts for a specific exam created by the logged-in teacher
// @route   GET /api/teachers/exams/:examId/attempts
// @access  Private/Teacher
const listExamAttemptsByExam = async (req, res) => {
   const teacherProfileId = req.user.profile._id;
   const examId = req.params.examId;

   try {
      const exam = await Exam.findOne({ _id: examId, teacher: teacherProfileId });

      if (!exam) {
         return res.status(404).json({ message: 'Exam not found or you are not authorized to view its attempts.' });
      }

      const attempts = await ExamAttempt.find({ exam: examId })
         .populate('student', 'firstName lastName studentId')
         .populate('exam', 'title duration totalMarks')
         .sort({ submissionDate: -1 });

      res.status(200).json(attempts);

   } catch (error) {
      console.error(`Error fetching exam attempts for exam ${examId} by teacher ${teacherProfileId}:`, error);
      if (error.name === 'CastError') {
         return res.status(400).json({ message: 'Invalid exam ID format.' });
      }
      res.status(500).json({ message: 'Server error fetching exam attempts.' });
   }
};

// @desc    Get all exam attempts for all exams created by the logged-in teacher
// @route   GET /api/teachers/results
// @access  Private/Teacher
const listAllExamAttemptsForTeacher = async (req, res) => {
   const teacherProfileId = req.user.profile._id;

   try {
      const attempts = await ExamAttempt.find({ teacher: teacherProfileId })
         .populate('exam', 'title totalMarks durationMinutes questionSet')
         .populate('student', 'firstName lastName registrationNo')
         .populate({
            path: 'exam',
            populate: {
               path: 'questionSet',
               populate: {
                  path: 'questions',
                  model: 'Question'
               }
            }
         })
         .populate({
            path: 'answers.question',
            model: 'Question',
            select: 'text questionText options correctAnswer'
         })
         .sort({ createdAt: -1 });

      res.status(200).json(attempts);

   } catch (error) {
      console.error(`Error fetching all exam attempts for teacher ${teacherProfileId}:`, error);
      res.status(500).json({ message: 'Server error fetching all exam attempts.' });
   }
};


module.exports = {
   uploadNotesAndGenerateQuestions,
   getTeacherQuestionSets,
   getQuestionSetById,
   updateQuestionInSet,
   createQuestionInSet,
   deleteQuestionFromSet,
   createExam,
   getRevaluationRequestsForTeacher,
   reviewStudentRevaluation,
   listMyExams,
   getAllStudentProfiles,
   deleteExam,
   deleteQuestionSet,
   publishExam,
   updateExam,
   getTeacherStats,
   listExamAttemptsByExam,
   listAllExamAttemptsForTeacher
};
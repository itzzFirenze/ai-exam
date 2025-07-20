const Subject = require('../models/Subject');
const Question = require('../models/Question');
const QuestionSet = require('../models/QuestionSet');
const { extractTextFromPdf } = require('../services/ocrService'); // Will create this
const { generateQuestionsAI } = require('../services/questionGenerationService'); // Will create this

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


module.exports = {
    uploadNotesAndGenerateQuestions,
    getTeacherQuestionSets,
    getQuestionSetById,
    updateQuestionInSet,
    deleteQuestionFromSet,
};
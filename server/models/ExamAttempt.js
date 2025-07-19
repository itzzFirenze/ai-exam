// models/ExamAttempt.js
const mongoose = require('mongoose');

const ExamAttemptSchema = new mongoose.Schema({
    exam: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Exam',
        required: true,
    },
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Student',
        required: true,
    },
    teacher: { // For convenience
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Teacher',
        required: true,
    },
    startTime: {
        type: Date,
        required: true,
    },
    endTime: { // Time when student submitted or timer ended
        type: Date,
    },
    status: { // 'started', 'completed', 'timed_out', 'interrupted'
        type: String,
        enum: ['started', 'completed', 'timed_out', 'interrupted'],
        default: 'started',
    },
    answers: [ // Embedded array for student answers to each question
        {
            question: { // The specific question ID from the Exam's questionSet
                type: mongoose.Schema.Types.ObjectId,
                ref: 'Question',
                required: true,
            },
            studentSelectedOption: { // The option selected by the student (string of the option text)
                type: String,
                trim: true,
            },
            isCorrect: { // Instantly checked
                type: Boolean,
                default: false,
            },
            scoreEarned: { // Score for this specific question (e.g., 1 for correct, 0 for incorrect)
                type: Number,
                min: 0,
                default: 0,
            },
        },
    ],
    totalScore: { // Sum of all scoreEarned
        type: Number,
        default: 0,
        min: 0,
    },
    isRevaluationRequested: {
        type: Boolean,
        default: false,
    },
    revaluationRequest: { // Reference to Revaluation model if requested
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Revaluation',
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
    updatedAt: {
        type: Date,
        default: Date.now,
    },
});

ExamAttemptSchema.pre('save', function (next) {
    this.updatedAt = Date.now();
    next();
});

module.exports = mongoose.model('ExamAttempt', ExamAttemptSchema);
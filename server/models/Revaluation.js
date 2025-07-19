// models/Revaluation.js
const mongoose = require('mongoose');

const RevaluationSchema = new mongoose.Schema({
    examAttempt: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'ExamAttempt',
        required: true,
        unique: true,
    },
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Student',
        required: true,
    },
    questionInAttempt: { // Specific question (from the attempt's answers array) the student wants re-evaluated
        type: mongoose.Schema.Types.ObjectId, // This points to Question model
        required: true,
    },
    studentAnswerSelected: { // The specific option student chose for this question
        type: String,
        required: true,
    },
    originalScoreForQuestion: { // Score before revaluation for this specific question
        type: Number,
        required: true,
        min: 0,
    },
    requestDescription: {
        type: String,
        required: true,
        trim: true,
    },
    requestDate: {
        type: Date,
        default: Date.now,
    },
    status: {
        type: String,
        enum: ['pending', 'in_review', 'completed', 'rejected'],
        default: 'pending',
    },
    reviewedByTeacher: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Teacher',
    },
    reviewDate: {
        type: Date,
    },
    finalScoreForQuestion: { // The new score for this question after revaluation
        type: Number,
        min: 0,
    },
    teacherComments: { // Comments from the teacher during revaluation
        type: String,
        trim: true,
    },
    // The total score of the exam attempt should be updated after revaluation
    // This is handled in the backend logic, not directly in this model.
    createdAt: {
        type: Date,
        default: Date.now,
    },
    updatedAt: {
        type: Date,
        default: Date.now,
    },
});

RevaluationSchema.pre('save', function (next) {
    this.updatedAt = Date.now();
    next();
});

module.exports = mongoose.model('Revaluation', RevaluationSchema);
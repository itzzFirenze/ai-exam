const mongoose = require('mongoose');

const RevaluationSchema = new mongoose.Schema({
    examAttempt: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'ExamAttempt',
        required: true,
    },
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Student',
        required: true,
    },
    requestedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    questionInAttempt: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
    },
    studentAnswerSelected: {
        type: String,
        required: true,
    },
    originalScoreForQuestion: {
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
    finalScoreForQuestion: {
        type: Number,
        min: 0,
    },
    teacherComments: {
        type: String,
        trim: true,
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

// Simple index: One revaluation per question per student (regardless of exam attempt)
RevaluationSchema.index({ questionInAttempt: 1, student: 1 }, { unique: true });

RevaluationSchema.pre('save', function (next) {
    this.updatedAt = Date.now();
    next();
});

module.exports = mongoose.model('Revaluation', RevaluationSchema);
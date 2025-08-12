const mongoose = require('mongoose');

const ExamSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true,
    },
    description: {
        type: String,
        trim: true,
    },
    subject: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Subject',
        required: true,
    },
    teacher: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Teacher',
        required: true,
    },
    questionSet: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'QuestionSet',
        required: true,
    },
    durationMinutes: {
        type: Number,
        required: true,
        min: 1,
    },
    scheduledDate: {
        type: Date,
        required: true,
    },
    totalMarks: {
        type: Number,
        required: true,
        min: 0,
    },
    assignedStudents: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Student',
        },
    ],
    status: {
        type: String,
        enum: ['draft', 'published', 'active', 'completed', 'archived'],
        default: 'draft',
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

ExamSchema.pre('save', function (next) {
    this.updatedAt = Date.now();
    next();
});

module.exports = mongoose.model('Exam', ExamSchema);
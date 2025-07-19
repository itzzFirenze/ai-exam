// models/Subject.js
const mongoose = require('mongoose');

const SubjectSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
    },
    code: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        uppercase: true,
    },
    course: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Course',
        required: true,
    },
    semester: {
        type: Number,
        required: true,
        min: 1,
    },
    assignedTeachers: [ // Teachers allowed to create exams for this subject
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Teacher',
        },
    ],
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

SubjectSchema.index({ code: 1, course: 1, semester: 1 }, { unique: true });

module.exports = mongoose.model('Subject', SubjectSchema);
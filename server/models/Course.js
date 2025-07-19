// models/Course.js
const mongoose = require('mongoose');

const CourseSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true,
        trim: true,
    },
    code: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        uppercase: true,
    },
    durationYears: {
        type: Number,
        min: 1,
    },
    semestersPerYear: {
        type: Number,
        default: 2,
    },
    coordinator: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Teacher',
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

module.exports = mongoose.model('Course', CourseSchema);
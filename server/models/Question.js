// models/Question.js
const mongoose = require('mongoose');

const QuestionSchema = new mongoose.Schema({
    text: {
        type: String,
        required: true,
        trim: true,
    },
    options: {
        type: [String],
        required: true,
        validate: {
            validator: function (v) {
                return v.length >= 2; // At least 2 options for MCQ
            },
            message: props => `${props.path} must have at least 2 options.`
        }
    },
    correctAnswer: { // The correct option string
        type: String,
        required: true,
        trim: true,
    },
    // Adding optional fields for question metadata that might come from AI or manual creation
    difficulty: {
        type: String,
        enum: ['easy', 'medium', 'hard'], // Can be set by teacher or AI
        default: 'medium',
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

QuestionSchema.pre('save', function (next) {
    this.updatedAt = Date.now();
    next();
});

module.exports = mongoose.model('Question', QuestionSchema);
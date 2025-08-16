const mongoose = require('mongoose');

const QuestionSetSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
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
    totalQuestions: {
        type: Number,
        required: true,
        min: 1,
    },
    questions: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Question',
            required: true,
        }
    ],
    sourceDocumentName: {
        type: String,
        required: true,
    },
    generatedAt: {
        type: Date,
        default: Date.now,
    },
    modifiedAt: {
        type: Date,
        default: Date.now,
    },
    isModifiedByTeacher: {
        type: Boolean,
        default: false,
    },
    aiModelUsed: {
        type: String,
        trim: true,
    },
    aiGenerationParameters: {
        type: String,
    }
});

QuestionSetSchema.pre('save', function (next) {
    this.modifiedAt = Date.now();
    next();
});

module.exports = mongoose.model('QuestionSet', QuestionSetSchema);
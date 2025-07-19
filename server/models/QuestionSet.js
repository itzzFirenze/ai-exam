// models/QuestionSet.js
const mongoose = require('mongoose');

const QuestionSetSchema = new mongoose.Schema({
    name: { // E.g., "AI Gen Set 1 for Module A", "Edited Set for Chapter 3"
        type: String,
        required: true,
        trim: true,
    },
    subject: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Subject',
        required: true,
    },
    teacher: { // Who initiated the generation/creation of this set
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Teacher',
        required: true,
    },
    totalQuestions: {
        type: Number,
        required: true,
        min: 1,
    },
    questions: [ // Array of referenced Question IDs
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Question',
            required: true,
        }
    ],
    // Metadata about the source document (not storing the document itself)
    sourceDocumentName: { // Name of the PDF uploaded by teacher for this set
        type: String,
        required: true,
    },
    // The extracted text used for AI generation (optional, can be very large)
    // Consider storing this in a separate service or just for debugging during dev.
    // extractedTextSnippet: { // Store a small snippet or hash of text for traceability
    //     type: String,
    // },
    generatedAt: {
        type: Date,
        default: Date.now,
    },
    modifiedAt: {
        type: Date,
        default: Date.now,
    },
    isModifiedByTeacher: { // Flag if teacher modified questions in this set
        type: Boolean,
        default: false,
    },
    aiModelUsed: { // Store which AI model (e.g., 'Gemini Pro 1.5', 'GPT-4') was used
        type: String,
        trim: true,
    },
    aiGenerationParameters: { // Store parameters/prompt used for AI generation
        type: String, // Can be JSON stringified if complex
    }
});

QuestionSetSchema.pre('save', function (next) {
    this.modifiedAt = Date.now();
    next();
});

module.exports = mongoose.model('QuestionSet', QuestionSetSchema);
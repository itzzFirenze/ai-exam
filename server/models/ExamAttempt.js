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
   teacher: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Teacher',
      required: true,
   },
   startTime: {
      type: Date,
      required: true,
   },
   endTime: {
      type: Date,
   },
   status: {
      type: String,
      enum: ['started', 'completed', 'timed_out', 'interrupted'],
      default: 'started',
   },
   answers: [
      {
         question: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Question',
            required: true,
         },
         studentSelectedOption: {
            type: String,
            trim: true,
         },
         isCorrect: {
            type: Boolean,
            default: false,
         },
         scoreEarned: {
            type: Number,
            min: 0,
            default: 0,
         },
      },
   ],
   totalScore: {
      type: Number,
      default: 0,
      min: 0,
   },
   isRevaluationRequested: {
      type: Boolean,
      default: false,
   },
   revaluationRequest: {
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
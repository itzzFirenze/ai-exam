const mongoose = require('mongoose');

const StudentSchema = new mongoose.Schema({
   firstName: {
      type: String,
      required: true,
      trim: true,
   },
   lastName: {
      type: String,
      required: true,
      trim: true,
   },
   registrationNo: {
      type: String,
      required: true,
      unique: true,
      trim: true,
   },
   course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: true,
   },
   currentSemester: {
      type: Number,
      required: true,
      min: 1,
      max: 12,
   },
   user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
   },
   enrolledSubjects: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subject',
      validate: {
         validator: function (v) {
            return v.length <= 4;
         },
         message: 'A student can only enroll in maximum 4 subjects.'
      }
   }],
   createdAt: {
      type: Date,
      default: Date.now,
   },
   updatedAt: {
      type: Date,
      default: Date.now,
   },
});

StudentSchema.pre('save', function (next) {
   this.updatedAt = Date.now();
   next();
});

module.exports = mongoose.model('Student', StudentSchema);
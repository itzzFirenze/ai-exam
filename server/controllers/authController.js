const User = require('../models/User');
const Teacher = require('../models/Teacher');
const Student = require('../models/Student');
const Course = require('../models/Course');
const Subject = require('../models/Subject');
const generateToken = require('../utils/generateToken');
const nodemailer = require('nodemailer');
const crypto = require('crypto');

const otpStorage = new Map();

// Configure nodemailer
const transporter = nodemailer.createTransport({
   service: 'gmail',
   auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
   },
});

// @desc    Register a new student
// @route   POST /api/auth/register/student
// @access  Public
const registerStudent = async (req, res) => {
   const { firstName, lastName, email, password, registrationNo, courseId, currentSemester } = req.body;

   try {
      const userExists = await User.findOne({ email });
      if (userExists) {
         return res.status(400).json({ message: 'User with this email already exists.' });
      }

      const studentRegNoExists = await Student.findOne({ registrationNo });
      if (studentRegNoExists) {
         return res.status(400).json({ message: 'Student with this registration number already exists.' });
      }

      const course = await Course.findById(courseId);
      if (!course) {
         return res.status(400).json({ message: 'Invalid Course ID provided.' });
      }

      const user = await User.create({
         email,
         password,
         role: 'student',
         isVerified: true,
      });

      const student = await Student.create({
         firstName,
         lastName,
         registrationNo,
         course: course._id,
         currentSemester,
         user: user._id,
      });

      user.profile = student._id;
      await user.save();

      res.status(201).json({
         message: 'Student registered successfully',
         user: {
            _id: user._id,
            email: user.email,
            role: user.role,
            isVerified: user.isVerified,
            token: generateToken(user._id),
            profile: {
               _id: student._id,
               firstName: student.firstName,
               lastName: student.lastName,
               registrationNo: student.registrationNo,
               course: student.course,
               currentSemester: student.currentSemester,
            }
         },
      });

   } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'Server error during student registration.' });
   }
};

// @desc    Register a new teacher (pending verification)
// @route   POST /api/auth/register/teacher
// @access  Public
const registerTeacher = async (req, res) => {
   const { firstName, lastName, email, password, teacherId, contactEmail, phone, department } = req.body;

   try {
      const userExists = await User.findOne({ email });
      if (userExists) {
         return res.status(400).json({ message: 'User with this email already exists.' });
      }

      const teacherIdExists = await Teacher.findOne({ teacherId });
      if (teacherIdExists) {
         return res.status(400).json({ message: 'Teacher with this ID already exists.' });
      }

      const user = await User.create({
         email,
         password,
         role: 'teacher',
         isVerified: false,
      });

      const teacher = await Teacher.create({
         firstName,
         lastName,
         teacherId,
         contactEmail: contactEmail || email,
         phone,
         department,
         user: user._id,
         registrationStatus: 'pending',
      });

      user.profile = teacher._id;
      await user.save();

      res.status(201).json({
         message: 'Teacher registration submitted successfully. Awaiting Admin verification.',
         user: {
            _id: user._id,
            email: user.email,
            role: user.role,
            isVerified: user.isVerified,
            profile: {
               _id: teacher._id,
               firstName: teacher.firstName,
               lastName: teacher.lastName,
               teacherId: teacher.teacherId,
               registrationStatus: teacher.registrationStatus,
            }
         },
      });

   } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'Server error during teacher registration.' });
   }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
   const { email, password } = req.body;

   try {
      const user = await User.findOne({ email });

      if (user && (await user.matchPassword(password))) {
         if (user.role === 'teacher' && !user.isVerified) {
            return res.status(403).json({ message: 'Your teacher account is pending verification by an Admin. Please wait for approval.' });
         }

         let profile = null;
         if (user.profile) {
            if (user.role === 'student') {
               profile = await Student.findById(user.profile).populate('course');
            } else if (user.role === 'teacher') {
               profile = await Teacher.findById(user.profile);
            }
         }

         res.json({
            _id: user._id,
            email: user.email,
            role: user.role,
            isVerified: user.isVerified,
            token: generateToken(user._id),
            profile: profile,
         });
      } else {
         res.status(401).json({ message: 'Invalid email or password.' });
      }

   } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({ message: 'Server error during login.' });
   }
};

// @desc    Get user profile (for logged-in user)
// @route   GET /api/auth/profile
// @access  Private (requires token)
const getUserProfile = async (req, res) => {
   try {
      if (req.user) {
         let profile = null;
         if (req.user.profile) {
            if (req.user.role === 'student') {
               profile = await Student.findById(req.user.profile).populate('course');
            } else if (req.user.role === 'teacher') {
               profile = await Teacher.findById(req.user.profile);
            }
         }

         res.json({
            _id: req.user._id,
            email: req.user.email,
            role: req.user.role,
            isVerified: req.user.isVerified,
            profile: profile,
         });
      } else {
         res.status(404).json({ message: 'User not found.' });
      }
   } catch (error) {
      console.error('Get profile error:', error);
      res.status(500).json({ message: 'Server error fetching profile.' });
   }
};

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private (requires token)
const updateProfile = async (req, res) => {
   try {
      const user = req.user;

      if (user.role === 'teacher') {
         const { firstName, lastName, contactEmail, phone, department, oldPassword, newPassword } = req.body;
         
         // Check if contactEmail is being changed and if it already exists
         if (contactEmail && contactEmail !== user.profile.contactEmail) {
            const existingTeacher = await Teacher.findOne({ 
               contactEmail,
               _id: { $ne: user.profile }
            });
            if (existingTeacher) {
               return res.status(400).json({ message: 'Contact email already exists.' });
            }
         }

         // Update teacher profile
         const updatedFields = {};
         if (firstName) updatedFields.firstName = firstName;
         if (lastName) updatedFields.lastName = lastName;
         if (contactEmail) updatedFields.contactEmail = contactEmail;
         if (phone !== undefined) updatedFields.phone = phone;
         if (department) updatedFields.department = department;

         const teacher = await Teacher.findByIdAndUpdate(
            user.profile,
            updatedFields,
            { new: true, runValidators: true }
         );

         // Handle password update with proper validation
         if (newPassword && oldPassword) {
            const userRecord = await User.findById(user._id);
            
            // Verify the old password
            const isOldPasswordCorrect = await userRecord.matchPassword(oldPassword);
            if (!isOldPasswordCorrect) {
               return res.status(400).json({ message: 'Current password is incorrect.' });
            }
            
            // Update with new password (pre-save hook will hash it)
            userRecord.password = newPassword;
            await userRecord.save();
         } else if (newPassword || oldPassword) {
            // If only one password field is provided
            return res.status(400).json({ 
               message: 'Both current password and new password are required to change password.' 
            });
         }

         res.json({
            message: 'Teacher profile updated successfully',
            profile: teacher
         });

      } else if (user.role === 'student') {
         const { firstName, lastName, registrationNo, courseId, currentSemester, oldPassword, newPassword } = req.body;

         // Check if registrationNo is being changed and if it already exists
         if (registrationNo && registrationNo !== user.profile.registrationNo) {
            const existingStudent = await Student.findOne({ 
               registrationNo,
               _id: { $ne: user.profile }
            });
            if (existingStudent) {
               return res.status(400).json({ message: 'Registration number already exists.' });
            }
         }

         // Validate course if provided
         if (courseId) {
            const course = await Course.findById(courseId);
            if (!course) {
               return res.status(400).json({ message: 'Invalid Course ID provided.' });
            }
         }

         // Get current student data to check if course or semester is changing
         const currentStudent = await Student.findById(user.profile);
         const isCourseChanging = courseId && courseId !== currentStudent.course.toString();
         const isSemesterChanging = currentSemester && currentSemester !== currentStudent.currentSemester;

         // Update student profile
         const updatedFields = {};
         if (firstName) updatedFields.firstName = firstName;
         if (lastName) updatedFields.lastName = lastName;
         if (registrationNo) updatedFields.registrationNo = registrationNo;
         if (courseId) updatedFields.course = courseId;
         if (currentSemester) updatedFields.currentSemester = currentSemester;

         // Clear enrolledSubjects if course or semester is changing
         if (isCourseChanging || isSemesterChanging) {
            updatedFields.enrolledSubjects = [];
         }

         const student = await Student.findByIdAndUpdate(
            user.profile,
            updatedFields,
            { new: true, runValidators: true }
         ).populate('course');

         // Handle password update with proper validation
         if (newPassword && oldPassword) {
            const userRecord = await User.findById(user._id);
            
            // Verify the old password
            const isOldPasswordCorrect = await userRecord.matchPassword(oldPassword);
            if (!isOldPasswordCorrect) {
               return res.status(400).json({ message: 'Current password is incorrect.' });
            }
            
            // Update with new password (pre-save hook will hash it)
            userRecord.password = newPassword;
            await userRecord.save();
         } else if (newPassword || oldPassword) {
            // If only one password field is provided
            return res.status(400).json({ 
               message: 'Both current password and new password are required to change password.' 
            });
         }

         // Add message about cleared subjects if applicable
         let message = 'Student profile updated successfully';
         if (isCourseChanging || isSemesterChanging) {
            message += '. Enrolled subjects have been cleared due to course/semester change.';
         }

         res.json({
            message: message,
            profile: student
         });

      } else {
         res.status(403).json({ message: 'Profile update not available for this role.' });
      }

   } catch (error) {
      console.error('Update profile error:', error);
      
      // Handle validation errors
      if (error.name === 'ValidationError') {
         const errors = Object.values(error.errors).map(err => err.message);
         return res.status(400).json({ message: errors.join(', ') });
      }
      
      res.status(500).json({ message: 'Server error updating profile.' });
   }
};

// @desc    Send OTP for password reset
// @route   POST /api/auth/forgot-password
// @access  Public
const forgotPassword = async (req, res) => {
   const { email } = req.body;

   try {
      const user = await User.findOne({ email });
      if (!user) {
         return res.status(404).json({ message: 'User with this email does not exist.' });
      }

      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      
      otpStorage.set(email, {
         otp: otp,
         expires: Date.now() + 5 * 60 * 1000,
      });

      // Test transporter connection and send email
      try {
         await transporter.verify();
         console.log('Email transporter is ready');

         // Email content
         const mailOptions = {
            from: process.env.EMAIL_USER,
            to: email,
            subject: 'Password Reset OTP - ExamAI',
            html: `
               <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9f9f9;">
                  <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 10px; text-align: center;">
                     <h2 style="color: white; margin: 0;">Password Reset Request</h2>
                  </div>
                  <div style="background: white; padding: 30px; border-radius: 10px; margin-top: 20px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
                     <p style="font-size: 16px; color: #333;">Hello,</p>
                     <p style="font-size: 16px; color: #333;">You have requested to reset your password. Your OTP is:</p>
                     <div style="background: #f0f0f0; padding: 20px; border-radius: 8px; text-align: center; margin: 20px 0;">
                        <h1 style="color: #667eea; font-size: 32px; margin: 0; letter-spacing: 8px;">${otp}</h1>
                     </div>
                     <p style="font-size: 14px; color: #666;">This OTP will expire in 5 minutes.</p>
                     <p style="font-size: 14px; color: #666;">If you didn't request this password reset, please ignore this email.</p>
                  </div>
                  <div style="text-align: center; margin-top: 20px;">
                     <p style="font-size: 12px; color: #999;">© 2024 ExamAI. All rights reserved.</p>
                  </div>
               </div>
            `,
         };

         const info = await transporter.sendMail(mailOptions);
         console.log('Email sent successfully:', info.messageId);

         res.status(200).json({
            message: 'OTP sent successfully to your email address.',
         });

      } catch (emailError) {
         console.error('Email sending error:', emailError);
         otpStorage.delete(email);
         return res.status(500).json({ 
            message: 'Failed to send OTP email. Please check your email configuration.',
            error: emailError.message 
         });
      }

   } catch (error) {
      console.error('Forgot password error:', error);
      res.status(500).json({ message: 'Server error sending OTP.' });
   }
};

// @desc    Verify OTP and reset password
// @route   POST /api/auth/reset-password
// @access  Public
const resetPassword = async (req, res) => {
   const { email, otp, newPassword } = req.body;

   try {
      const storedOtpData = otpStorage.get(email);
      if (!storedOtpData) {
         return res.status(400).json({ message: 'OTP not found or expired.' });
      }

      if (Date.now() > storedOtpData.expires) {
         otpStorage.delete(email);
         return res.status(400).json({ message: 'OTP has expired.' });
      }

      if (storedOtpData.otp !== otp) {
         return res.status(400).json({ message: 'Invalid OTP.' });
      }

      const user = await User.findOne({ email });
      if (!user) {
         return res.status(404).json({ message: 'User not found.' });
      }

      user.password = newPassword;
      await user.save();

      otpStorage.delete(email);

      res.status(200).json({
         message: 'Password reset successfully.',
      });

   } catch (error) {
      console.error('Reset password error:', error);
      res.status(500).json({ message: 'Server error resetting password.' });
   }
};

module.exports = {
   registerStudent,
   registerTeacher,
   loginUser,
   getUserProfile,
   updateProfile,
   forgotPassword,
   resetPassword
};
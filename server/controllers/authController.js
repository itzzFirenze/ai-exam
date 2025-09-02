const User = require('../models/User');
const Teacher = require('../models/Teacher');
const Student = require('../models/Student');
const Course = require('../models/Course');
const Subject = require('../models/Subject');
const generateToken = require('../utils/generateToken');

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


module.exports = {
   registerStudent,
   registerTeacher,
   loginUser,
   getUserProfile,
};
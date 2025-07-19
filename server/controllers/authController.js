// server/controllers/authController.js
const User = require('../models/User');
const Teacher = require('../models/Teacher');
const Student = require('../models/Student');
const Course = require('../models/Course');
const generateToken = require('../utils/generateToken');

// @desc    Register a new student
// @route   POST /api/auth/register/student
// @access  Public
const registerStudent = async (req, res) => {
    const { firstName, lastName, email, password, registrationNo, courseId, currentSemester } = req.body;

    try {
        // Check if email already exists in User model
        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ message: 'User with this email already exists.' });
        }

        // Check if registration number already exists in Student model
        const studentRegNoExists = await Student.findOne({ registrationNo });
        if (studentRegNoExists) {
            return res.status(400).json({ message: 'Student with this registration number already exists.' });
        }

        // Verify courseId exists
        const course = await Course.findById(courseId);
        if (!course) {
            return res.status(400).json({ message: 'Invalid Course ID provided.' });
        }

        // Create the User (student role, automatically verified)
        const user = await User.create({
            email,
            password,
            role: 'student',
            isVerified: true, // Students are immediately verified
        });

        // Create the Student profile
        const student = await Student.create({
            firstName,
            lastName,
            registrationNo,
            course: course._id,
            currentSemester,
            user: user._id, // Link to the User document
        });

        // Update the User document to reference the created Student profile
        user.profile = student._id;
        await user.save(); // Save the updated user with profile reference

        res.status(201).json({
            message: 'Student registered successfully',
            user: {
                _id: user._id,
                email: user.email,
                role: user.role,
                isVerified: user.isVerified,
                token: generateToken(user._id),
                profile: { // Include some student profile details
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
        // Check if email already exists in User model
        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ message: 'User with this email already exists.' });
        }

        // Check if teacherId already exists in Teacher model
        const teacherIdExists = await Teacher.findOne({ teacherId });
        if (teacherIdExists) {
            return res.status(400).json({ message: 'Teacher with this ID already exists.' });
        }

        // Create the User (teacher role, not yet verified)
        const user = await User.create({
            email,
            password,
            role: 'teacher',
            isVerified: false, // Teacher accounts require admin verification
        });

        // Create the Teacher profile
        const teacher = await Teacher.create({
            firstName,
            lastName,
            teacherId,
            contactEmail: contactEmail || email, // Use provided contactEmail or main email
            phone,
            department,
            user: user._id, // Link to the User document
            registrationStatus: 'pending', // Set status to pending
        });

        // Update the User document to reference the created Teacher profile
        user.profile = teacher._id;
        await user.save(); // Save the updated user with profile reference

        res.status(201).json({
            message: 'Teacher registration submitted successfully. Awaiting Admin verification.',
            user: {
                _id: user._id,
                email: user.email,
                role: user.role,
                isVerified: user.isVerified, // Will be false here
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
        // Find user by email (without populate for now)
        const user = await User.findOne({ email });

        if (user && (await user.matchPassword(password))) {
            // Check if teacher account is verified
            if (user.role === 'teacher' && !user.isVerified) {
                return res.status(403).json({ message: 'Your teacher account is pending verification by an Admin. Please wait for approval.' });
            }

            // Manually fetch the profile based on user role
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
        // req.user is populated by the 'protect' middleware
        if (req.user) {
            // Manually fetch the profile based on user role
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
// server/controllers/userController.js
const User = require('../models/User');
const Teacher = require('../models/Teacher');
const Student = require('../models/Student');
const Course = require('../models/Course'); // Might be needed for detailed student profiles

// @desc    Get all users (Admin only)
// @route   GET /api/users
// @access  Private/Admin
const getAllUsers = async (req, res) => {
    try {
        // Find all users and populate their profiles.
        // Using a conditional populate based on role for efficiency
        const users = await User.find({})
            .populate({
                path: 'profile',
                model: 'Student', // Specify model for 'student' role
                match: { role: 'student' }, // Match role for populate (optional, but good for clarity)
                populate: { // Nested populate for student's course
                    path: 'course',
                    model: 'Course'
                }
            })
            .populate({
                path: 'profile',
                model: 'Teacher', // Specify model for 'teacher' role
                match: { role: 'teacher' } // Match role for populate
            })
            .select('-password'); // Exclude passwords from the response

        // Filter out users without a profile (if any, though our registration ensures it)
        // or just present them as they are.
        res.status(200).json(users);

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error fetching users.' });
    }
};


// @desc    Get a single user by ID (Admin only)
// @route   GET /api/users/:id
// @access  Private/Admin
const getUserById = async (req, res) => {
    try {
        const user = await User.findById(req.params.id)
            .select('-password')
            .populate({
                path: 'profile',
                model: 'Student',
                match: { role: 'student' },
                populate: {
                    path: 'course',
                    model: 'Course'
                }
            })
            .populate({
                path: 'profile',
                model: 'Teacher',
                match: { role: 'teacher' }
            });

        if (user) {
            res.status(200).json(user);
        } else {
            res.status(404).json({ message: 'User not found.' });
        }
    } catch (error) {
        console.error(error);
        // Handle CastError for invalid IDs
        if (error.name === 'CastError') {
            return res.status(400).json({ message: 'Invalid user ID format.' });
        }
        res.status(500).json({ message: 'Server error fetching user.' });
    }
};


// @desc    Verify/Approve a teacher's registration (Admin only)
// @route   PUT /api/users/verify-teacher/:id
// @access  Private/Admin
const verifyTeacher = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({ message: 'User not found.' });
        }

        if (user.role !== 'teacher') {
            return res.status(400).json({ message: 'User is not a teacher.' });
        }

        // Check if teacher profile exists and is not already verified
        const teacherProfile = await Teacher.findById(user.profile);

        if (!teacherProfile) {
            return res.status(404).json({ message: 'Teacher profile not found for this user.' });
        }

        if (user.isVerified && teacherProfile.registrationStatus === 'approved') {
            return res.status(400).json({ message: 'Teacher already verified.' });
        }

        // Update User's isVerified status
        user.isVerified = true;
        await user.save();

        // Update Teacher's registrationStatus
        teacherProfile.registrationStatus = 'approved';
        await teacherProfile.save();

        res.status(200).json({
            message: 'Teacher verified successfully.',
            user: {
                _id: user._id,
                email: user.email,
                role: user.role,
                isVerified: user.isVerified,
                profile: {
                    _id: teacherProfile._id,
                    firstName: teacherProfile.firstName,
                    lastName: teacherProfile.lastName,
                    teacherId: teacherProfile.teacherId,
                    registrationStatus: teacherProfile.registrationStatus,
                },
            },
        });

    } catch (error) {
        console.error(error);
        // Handle CastError for invalid IDs
        if (error.name === 'CastError') {
            return res.status(400).json({ message: 'Invalid user ID format.' });
        }
        res.status(500).json({ message: 'Server error during teacher verification.' });
    }
};

// @desc    Delete a user (Admin only)
// @route   DELETE /api/users/:id
// @access  Private/Admin
const deleteUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({ message: 'User not found.' });
        }

        // Prevent Admin from deleting themselves
        if (user.role === 'admin' && user._id.toString() === req.user._id.toString()) {
             return res.status(403).json({ message: 'Admin cannot delete their own account via this route.' });
        }


        // Delete associated profile (Teacher or Student)
        if (user.profile && (user.role === 'teacher' || user.role === 'student')) {
            if (user.role === 'teacher') {
                await Teacher.findByIdAndDelete(user.profile);
            } else if (user.role === 'student') {
                await Student.findByIdAndDelete(user.profile);
            }
        }

        await User.findByIdAndDelete(req.params.id);

        res.status(200).json({ message: 'User and associated profile deleted successfully.' });

    } catch (error) {
        console.error(error);
        if (error.name === 'CastError') {
            return res.status(400).json({ message: 'Invalid user ID format.' });
        }
        res.status(500).json({ message: 'Server error during user deletion.' });
    }
};


module.exports = {
    getAllUsers,
    getUserById,
    verifyTeacher,
    deleteUser,
};
const User = require('../models/User');
const Teacher = require('../models/Teacher');
const Student = require('../models/Student');
const Course = require('../models/Course');
const Subject = require('../models/Subject');

// @desc    Get all users (Admin only)
// @route   GET /api/users
// @access  Private/Admin
const getAllUsers = async (req, res) => {
   try {
      // Find all users first without populate
      const users = await User.find({}).select('-password');

      // Manually populate profiles based on role
      const populatedUsers = await Promise.all(
         users.map(async (user) => {
            const userObj = user.toObject();

            if (user.role === 'student') {
               const studentProfile = await Student.findById(user.profile).populate('course');
               userObj.profile = studentProfile;
            } else if (user.role === 'teacher') {
               const teacherProfile = await Teacher.findById(user.profile);
               userObj.profile = teacherProfile;
            }

            return userObj;
         })
      );

      res.status(200).json(populatedUsers);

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
      const user = await User.findById(req.params.id).select('-password');

      if (!user) {
         return res.status(404).json({ message: 'User not found.' });
      }

      const userObj = user.toObject();

      // Manually populate profile based on role
      if (user.role === 'student') {
         const studentProfile = await Student.findById(user.profile).populate('course');
         userObj.profile = studentProfile;
      } else if (user.role === 'teacher') {
         const teacherProfile = await Teacher.findById(user.profile);
         userObj.profile = teacherProfile;
      }

      res.status(200).json(userObj);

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

// @desc    Get admin dashboard statistics
// @route   GET /api/admin/stats
// @access  Private/Admin
const getAdminStats = async (req, res) => {
   try {
      // Get total users count
      const totalUsers = await User.countDocuments();

      // Get active courses count
      const activeCourses = await Course.countDocuments();

      // Get total subjects count
      const totalSubjects = await Subject.countDocuments();

      // Get total students count
      const totalStudents = await Student.countDocuments();

      // Additional stats you might want to include
      const totalTeachers = await User.countDocuments({ role: 'teacher' });
      const verifiedTeachers = await User.countDocuments({ role: 'teacher', isVerified: true });
      const pendingTeachers = await User.countDocuments({ role: 'teacher', isVerified: false });

      res.json({
         totalUsers,
         activeCourses,
         totalSubjects,
         totalStudents,
         totalTeachers,
         verifiedTeachers,
         pendingTeachers,
      });
   } catch (error) {
      console.error('Error fetching admin stats:', error);
      res.status(500).json({
         message: 'Server error while fetching statistics',
         error: error.message
      });
   }
};

// @desc    Get all approved teachers (Admin only)
// @route   GET /api/admin/users/teachers
// @access  Private/Admin
const getAllTeachers = async (req, res) => {
   try {
      const teachers = await Teacher.find({ registrationStatus: 'approved' })
         .populate('user', 'isVerified')
         .select('firstName lastName teacherId contactEmail department registrationStatus')
         .sort({ firstName: 1, lastName: 1 });
      
      // Filter only verified teachers
      const verifiedTeachers = teachers.filter(teacher => teacher.user && teacher.user.isVerified);
      
      res.status(200).json(verifiedTeachers);
   } catch (error) {
      console.error('Error fetching teachers:', error);
      res.status(500).json({ message: 'Server error fetching teachers.' });
   }
};


module.exports = {
   getAllUsers,
   getUserById,
   verifyTeacher,
   deleteUser,
   getAdminStats,
   getAllTeachers
};
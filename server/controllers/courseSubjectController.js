const Course = require('../models/Course');
const Subject = require('../models/Subject');
const Teacher = require('../models/Teacher');
const Student = require('../models/Student');

// --- Course Management ---

// @desc    Create a new course (Admin only)
// @route   POST /api/courses
// @access  Private/Admin
const createCourse = async (req, res) => {
   const { name, code, durationYears, semestersPerYear, coordinator } = req.body;

   try {
      const courseExists = await Course.findOne({ $or: [{ name }, { code }] });
      if (courseExists) {
         return res.status(400).json({ message: 'Course with this name or code already exists.' });
      }

      if (coordinator) {
         const teacherExists = await Teacher.findById(coordinator);
         if (!teacherExists) {
            return res.status(404).json({ message: 'Coordinator teacher not found.' });
         }
      }

      const course = await Course.create({
         name,
         code,
         durationYears,
         semestersPerYear,
         coordinator: coordinator || null,
      });

      res.status(201).json({ message: 'Course created successfully', course });

   } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'Server error creating course.' });
   }
};

// @desc    Get all courses (Admin & Teachers for assignment, Students for registration)
// @route   GET /api/courses
// @access  Private
const getAllCourses = async (req, res) => {
   try {
      const courses = await Course.find({}).populate('coordinator', 'firstName lastName teacherId contactEmail');
      res.status(200).json(courses);
   } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'Server error fetching courses.' });
   }
};

// @desc    Get course by ID (Admin & Teachers, Students)
// @route   GET /api/courses/:id
// @access  Private
const getCourseById = async (req, res) => {
   try {
      const course = await Course.findById(req.params.id).populate('coordinator', 'firstName lastName teacherId contactEmail');

      if (!course) {
         return res.status(404).json({ message: 'Course not found.' });
      }
      res.status(200).json(course);
   } catch (error) {
      console.error(error);
      if (error.name === 'CastError') {
         return res.status(400).json({ message: 'Invalid course ID format.' });
      }
      res.status(500).json({ message: 'Server error fetching course.' });
   }
};

// @desc    Update a course (Admin only)
// @route   PUT /api/courses/:id
// @access  Private/Admin
const updateCourse = async (req, res) => {
   const { name, code, durationYears, semestersPerYear, coordinator } = req.body;

   try {
      const course = await Course.findById(req.params.id);

      if (!course) {
         return res.status(404).json({ message: 'Course not found.' });
      }

      // Check for duplicate name/code if they are being updated
      if (name && name !== course.name) {
         const nameExists = await Course.findOne({ name });
         if (nameExists && nameExists._id.toString() !== course._id.toString()) {
            return res.status(400).json({ message: 'Another course with this name already exists.' });
         }
      }
      if (code && code !== course.code) {
         const codeExists = await Course.findOne({ code });
         if (codeExists && codeExists._id.toString() !== course._id.toString()) {
            return res.status(400).json({ message: 'Another course with this code already exists.' });
         }
      }

      if (coordinator) {
         const teacherExists = await Teacher.findById(coordinator);
         if (!teacherExists) {
            return res.status(404).json({ message: 'Coordinator teacher not found.' });
         }
      } else if (coordinator === null) { // Allow setting coordinator to null
         course.coordinator = null;
      }


      course.name = name || course.name;
      course.code = code || course.code;
      course.durationYears = durationYears || course.durationYears;
      course.semestersPerYear = semestersPerYear || course.semestersPerYear;
      if (coordinator !== undefined) { // Only update if provided in body
         course.coordinator = coordinator;
      }


      const updatedCourse = await course.save();
      res.status(200).json({ message: 'Course updated successfully', course: updatedCourse });

   } catch (error) {
      console.error(error);
      if (error.name === 'CastError') {
         return res.status(400).json({ message: 'Invalid course ID format or invalid coordinator ID.' });
      }
      res.status(500).json({ message: 'Server error updating course.' });
   }
};

// @desc    Delete a course (Admin only)
// @route   DELETE /api/courses/:id
// @access  Private/Admin
const deleteCourse = async (req, res) => {
   try {
      const course = await Course.findById(req.params.id);

      if (!course) {
         return res.status(404).json({ message: 'Course not found.' });
      }

      // Prevent deletion if there are subjects linked to this course
      const subjectsCount = await Subject.countDocuments({ course: req.params.id });
      if (subjectsCount > 0) {
         return res.status(400).json({ message: 'Cannot delete course. Subjects are linked to it. Delete subjects first.' });
      }

      // Optionally: Prevent deletion if there are students linked to this course
      const studentsCount = await Student.countDocuments({ course: req.params.id });
      if (studentsCount > 0) {
         return res.status(400).json({ message: 'Cannot delete course. Students are enrolled in it. Reassign or delete students first.' });
      }


      await course.deleteOne(); // Use deleteOne() or deleteMany() in Mongoose 6+

      res.status(200).json({ message: 'Course deleted successfully.' });

   } catch (error) {
      console.error(error);
      if (error.name === 'CastError') {
         return res.status(400).json({ message: 'Invalid course ID format.' });
      }
      res.status(500).json({ message: 'Server error deleting course.' });
   }
};


// --- Subject Management ---

// @desc    Create a new subject (Admin only)
// @route   POST /api/subjects
// @access  Private/Admin
const createSubject = async (req, res) => {
   const { name, code, courseId, semester } = req.body;

   try {
      const course = await Course.findById(courseId);
      if (!course) {
         return res.status(404).json({ message: 'Course not found.' });
      }

      // Check for unique subject code within the context of a course/semester
      const subjectExists = await Subject.findOne({ code, course: courseId, semester });
      if (subjectExists) {
         return res.status(400).json({ message: 'Subject with this code already exists for this course and semester.' });
      }

      const subject = await Subject.create({
         name,
         code,
         course: courseId,
         semester,
      });

      res.status(201).json({ message: 'Subject created successfully', subject });

   } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'Server error creating subject.' });
   }
};

// @desc    Get all subjects (Admin & Teachers, Students)
// @route   GET /api/subjects
// @access  Private
const getAllSubjects = async (req, res) => {
   try {
      const subjects = await Subject.find({})
         .populate('course', 'name code')
         .populate('assignedTeachers', 'firstName lastName teacherId contactEmail');
      res.status(200).json(subjects);
   } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'Server error fetching subjects.' });
   }
};

// @desc    Get subject by ID (Admin & Teachers, Students)
// @route   GET /api/subjects/:id
// @access  Private
const getSubjectById = async (req, res) => {
   try {
      const subject = await Subject.findById(req.params.id)
         .populate('course', 'name code')
         .populate('assignedTeachers', 'firstName lastName teacherId contactEmail');

      if (!subject) {
         return res.status(404).json({ message: 'Subject not found.' });
      }
      res.status(200).json(subject);
   } catch (error) {
      console.error(error);
      if (error.name === 'CastError') {
         return res.status(400).json({ message: 'Invalid subject ID format.' });
      }
      res.status(500).json({ message: 'Server error fetching subject.' });
   }
};


// @desc    Update a subject (Admin only)
// @route   PUT /api/subjects/:id
// @access  Private/Admin
const updateSubject = async (req, res) => {
   const { name, code, courseId, semester } = req.body;

   try {
      const subject = await Subject.findById(req.params.id);

      if (!subject) {
         return res.status(404).json({ message: 'Subject not found.' });
      }

      // If courseId is updated, check if it's a valid course
      if (courseId && courseId.toString() !== subject.course.toString()) {
         const newCourse = await Course.findById(courseId);
         if (!newCourse) {
            return res.status(404).json({ message: 'New course not found.' });
         }
         subject.course = courseId;
      }

      // Check for duplicate code within the new course/semester context
      if ((code && code !== subject.code) || (semester && semester !== subject.semester) || (courseId && courseId.toString() !== subject.course.toString())) {
         const duplicateCheck = await Subject.findOne({
            code: code || subject.code,
            course: courseId || subject.course,
            semester: semester || subject.semester
         });
         if (duplicateCheck && duplicateCheck._id.toString() !== subject._id.toString()) {
            return res.status(400).json({ message: 'Subject with this code already exists for the specified course and semester.' });
         }
      }

      subject.name = name || subject.name;
      subject.code = code || subject.code;
      subject.semester = semester || subject.semester;

      const updatedSubject = await subject.save();
      res.status(200).json({ message: 'Subject updated successfully', subject: updatedSubject });

   } catch (error) {
      console.error(error);
      if (error.name === 'CastError') {
         return res.status(400).json({ message: 'Invalid subject ID or course ID format.' });
      }
      res.status(500).json({ message: 'Server error updating subject.' });
   }
};

// @desc    Delete a subject (Admin only)
// @route   DELETE /api/subjects/:id
// @access  Private/Admin
const deleteSubject = async (req, res) => {
   try {
      const subject = await Subject.findById(req.params.id);

      if (!subject) {
         return res.status(404).json({ message: 'Subject not found.' });
      }

      // Prevent deletion if there are question sets or exams linked to this subject
      // This logic will be added later when QuestionSet and Exam models are used
      // For now, assume no dependencies.

      await subject.deleteOne();

      res.status(200).json({ message: 'Subject deleted successfully.' });

   } catch (error) {
      console.error(error);
      if (error.name === 'CastError') {
         return res.status(400).json({ message: 'Invalid subject ID format.' });
      }
      res.status(500).json({ message: 'Server error deleting subject.' });
   }
};


// @desc    Assign a teacher to a subject (Admin only)
// @route   PUT /api/subjects/:id/assign-teacher
// @access  Private/Admin
const assignTeacherToSubject = async (req, res) => {
   const { teacherId } = req.body; // Expect an array of teacher IDs if assigning multiple: { teacherIds: ["id1", "id2"] }

   try {
      const subject = await Subject.findById(req.params.id);
      if (!subject) {
         return res.status(404).json({ message: 'Subject not found.' });
      }

      const teacher = await Teacher.findById(teacherId).populate('user', 'isVerified'); // Check if teacher exists
      if (!teacher || !teacher.user.isVerified) { // Ensure teacher exists AND is verified
         return res.status(404).json({ message: 'Teacher not found or not yet verified.' });
      }


      // Add teacher to assignedTeachers array if not already present
      if (!subject.assignedTeachers.includes(teacherId)) {
         subject.assignedTeachers.push(teacherId);
         await subject.save();
         res.status(200).json({ message: 'Teacher assigned to subject successfully.', subject });
      } else {
         res.status(400).json({ message: 'Teacher is already assigned to this subject.' });
      }

   } catch (error) {
      console.error(error);
      if (error.name === 'CastError') {
         return res.status(400).json({ message: 'Invalid subject ID or teacher ID format.' });
      }
      res.status(500).json({ message: 'Server error assigning teacher to subject.' });
   }
};

// @desc    Remove a teacher from a subject (Admin only)
// @route   PUT /api/subjects/:id/remove-teacher
// @access  Private/Admin
const removeTeacherFromSubject = async (req, res) => {
   const { teacherId } = req.body;

   try {
      const subject = await Subject.findById(req.params.id);
      if (!subject) {
         return res.status(404).json({ message: 'Subject not found.' });
      }

      const initialLength = subject.assignedTeachers.length;
      subject.assignedTeachers = subject.assignedTeachers.filter(id => id.toString() !== teacherId);

      if (subject.assignedTeachers.length < initialLength) {
         await subject.save();
         res.status(200).json({ message: 'Teacher removed from subject successfully.', subject });
      } else {
         res.status(400).json({ message: 'Teacher was not assigned to this subject.' });
      }

   } catch (error) {
      console.error(error);
      if (error.name === 'CastError') {
         return res.status(400).json({ message: 'Invalid subject ID or teacher ID format.' });
      }
      res.status(500).json({ message: 'Server error removing teacher from subject.' });
   }
};

// @desc    Get student's enrolled subjects
// @route   GET /api/students/subjects
// @access  Private/Student
const getStudentSubjects = async (req, res) => {
   try {
      const studentProfileId = req.user.profile._id;

      const student = await Student.findById(studentProfileId)
         .populate({
            path: 'enrolledSubjects',
            select: 'name code semester',
            populate: {
               path: 'course',
               select: 'name'
            }
         });

      if (!student) {
         return res.status(404).json({ message: 'Student profile not found.' });
      }

      res.status(200).json(student.enrolledSubjects || []);

   } catch (error) {
      console.error('Error fetching student subjects:', error);
      res.status(500).json({ message: 'Server error fetching student subjects.' });
   }
};

// @desc    Get available subjects for student's course and semester
// @route   GET /api/students/subjects/available
// @access  Private/Student
const getAvailableSubjects = async (req, res) => {
   try {
      const { course, semester } = req.query;
      const studentProfileId = req.user.profile._id;

      // Get student info to validate course and semester
      const student = await Student.findById(studentProfileId);

      if (!student) {
         return res.status(404).json({ message: 'Student profile not found.' });
      }

      // Use student's course and semester if not provided in query
      const searchCourse = course || student.course;
      const searchSemester = semester || student.currentSemester;

      const subjects = await Subject.find({
         course: searchCourse,
         semester: searchSemester
      })
         .populate('course', 'name')
         .select('name code semester assignedTeachers')
         .sort({ code: 1 });

      res.status(200).json(subjects);

   } catch (error) {
      console.error('Error fetching available subjects:', error);
      res.status(500).json({ message: 'Server error fetching available subjects.' });
   }
};

// @desc    Update student's subject selection
// @route   PUT /api/students/subjects
// @access  Private/Student
const updateStudentSubjects = async (req, res) => {
   try {
      const { subjectIds } = req.body;
      const studentProfileId = req.user.profile._id;

      // Validate input
      if (!Array.isArray(subjectIds)) {
         return res.status(400).json({ message: 'Subject IDs must be provided as an array.' });
      }

      if (subjectIds.length > 4) {
         return res.status(400).json({ message: 'Maximum 4 subjects can be selected.' });
      }

      // Get student
      const student = await Student.findById(studentProfileId);

      if (!student) {
         return res.status(404).json({ message: 'Student profile not found.' });
      }

      // Validate that all provided subject IDs exist and are available for this student
      if (subjectIds.length > 0) {
         const validSubjects = await Subject.find({
            _id: { $in: subjectIds },
            course: student.course,
            semester: student.currentSemester
         });

         if (validSubjects.length !== subjectIds.length) {
            return res.status(400).json({
               message: 'One or more selected subjects are not valid for your course and semester.'
            });
         }
      }

      // Update student's enrolled subjects
      const updatedStudent = await Student.findByIdAndUpdate(
         studentProfileId,
         {
            enrolledSubjects: subjectIds,
            updatedAt: new Date()
         },
         { new: true }
      ).populate({
         path: 'enrolledSubjects',
         select: 'name code semester',
         populate: {
            path: 'course',
            select: 'name'
         }
      });

      res.status(200).json({
         message: 'Subject selection updated successfully.',
         enrolledSubjects: updatedStudent.enrolledSubjects,
         totalSelected: updatedStudent.enrolledSubjects.length
      });

   } catch (error) {
      console.error('Error updating student subjects:', error);
      if (error.name === 'CastError') {
         return res.status(400).json({ message: 'Invalid subject ID format.' });
      }
      res.status(500).json({ message: 'Server error updating subject selection.' });
   }
};


module.exports = {
   createCourse,
   getAllCourses,
   getCourseById,
   updateCourse,
   deleteCourse,
   createSubject,
   getAllSubjects,
   getSubjectById,
   updateSubject,
   deleteSubject,
   assignTeacherToSubject,
   removeTeacherFromSubject,
   getStudentSubjects,
   getAvailableSubjects,
   updateStudentSubjects
};
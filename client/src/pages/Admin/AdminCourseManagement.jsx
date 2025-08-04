import React, { useEffect, useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { BookOpen, Plus, Edit3, Trash2, ArrowLeft, User, Clock, Calendar, Code, XCircle, CheckCircle, Search, Filter, ArrowUpDown, ArrowUp, ArrowDown, ChevronDown, ChevronUp } from 'lucide-react';
import { listCourses, createCourse, updateCourse, deleteCourse } from '../../redux/actions/courseActions';
import { COURSE_CREATE_RESET, COURSE_UPDATE_RESET } from '../../redux/constants/courseConstants';

const AdminCourseManagement = () => {
   const [showModal, setShowModal] = useState(false);
   const [showDeleteModal, setShowDeleteModal] = useState(false);
   const [editMode, setEditMode] = useState(false);
   const [courseId, setCourseId] = useState(null);
   const [selectedCourse, setSelectedCourse] = useState(null);
   const [name, setName] = useState('');
   const [code, setCode] = useState('');
   const [durationYears, setDurationYears] = useState('');
   const [semestersPerYear, setSemestersPerYear] = useState('');
   const [coordinator, setCoordinator] = useState('');
   const [coordinatorName, setCoordinatorName] = useState('');
   const [searchTerm, setSearchTerm] = useState('');
   const [sortOrder, setSortOrder] = useState('none'); // 'none', 'asc', 'desc'

   // Teacher dropdown states
   const [teachers, setTeachers] = useState([]);
   const [filteredTeachers, setFilteredTeachers] = useState([]);
   const [showTeacherDropdown, setShowTeacherDropdown] = useState(false);
   const [loadingTeachers, setLoadingTeachers] = useState(false);

   const dispatch = useDispatch();
   const navigate = useNavigate();

   const userLogin = useSelector((state) => state.userLogin);
   const { userInfo } = userLogin;

   const courseList = useSelector((state) => state.courseList);
   const { loading: loadingCourses, error: errorCourses, courses } = courseList;

   const courseCreate = useSelector((state) => state.courseCreate);
   const { loading: loadingCreate, error: errorCreate, success: successCreate } = courseCreate;

   const courseUpdate = useSelector((state) => state.courseUpdate);
   const { loading: loadingUpdate, error: errorUpdate, success: successUpdate } = courseUpdate;

   const courseDelete = useSelector((state) => state.courseDelete);
   const { loading: loadingDelete, error: errorDelete, success: successDelete } = courseDelete;

   // Fetch teachers function
   const fetchTeachers = useCallback(async () => {
      try {
         setLoadingTeachers(true);
         const response = await fetch('/api/users/teachers', {
            headers: {
               'Authorization': `Bearer ${userInfo.token}`,
               'Content-Type': 'application/json'
            }
         });

         if (response.ok) {
            const data = await response.json();
            // Filter only approved teachers
            const approvedTeachers = data.filter(teacher => teacher.registrationStatus === 'approved');
            setTeachers(approvedTeachers);
         } else {
            console.error('Failed to fetch teachers:', response.status, response.statusText);
         }
      } catch (error) {
         console.error('Error fetching teachers:', error);
      } finally {
         setLoadingTeachers(false);
      }
   }, [userInfo?.token]); // Only depend on userInfo.token

   useEffect(() => {
      if (userInfo && userInfo.role === 'admin') {
         dispatch(listCourses());
         fetchTeachers(); // Now this is stable
      } else {
         navigate('/login');
      }

      // Refetch courses after successful create, update, or delete
      if (successCreate || successUpdate || successDelete) {
         setShowModal(false);
         setShowDeleteModal(false);
         setEditMode(false);
         setCourseId(null);
         setSelectedCourse(null);
         setName('');
         setCode('');
         setDurationYears('');
         setSemestersPerYear('');
         setCoordinator('');
         setCoordinatorName('');
         setShowTeacherDropdown(false);

         dispatch(listCourses());
         dispatch({ type: COURSE_CREATE_RESET });
         dispatch({ type: COURSE_UPDATE_RESET });
      }
   }, [dispatch, navigate, userInfo, successCreate, successUpdate, successDelete, fetchTeachers]);

   // Filter teachers based on coordinator name input
   useEffect(() => {
      if (coordinatorName.trim() === '') {
         setFilteredTeachers([]);
         setShowTeacherDropdown(false);
      } else {
         const filtered = teachers.filter(teacher => {
            const fullName = `${teacher.firstName} ${teacher.lastName}`.toLowerCase();
            const teacherId = teacher.teacherId.toLowerCase();
            const email = teacher.contactEmail.toLowerCase();
            const searchLower = coordinatorName.toLowerCase();

            return fullName.includes(searchLower) ||
               teacherId.includes(searchLower) ||
               email.includes(searchLower);
         });
         setFilteredTeachers(filtered);

         // Don't auto-show dropdown when pre-filling for edit, only when user is actively typing
         const isExactMatch = filtered.some(teacher =>
            `${teacher.firstName} ${teacher.lastName}` === coordinatorName
         );

         if (!isExactMatch) {
            setShowTeacherDropdown(filtered.length > 0);
         }
      }
   }, [coordinatorName, teachers]);

   const openCreateModal = () => {
      setEditMode(false);
      setCourseId(null);
      setName('');
      setCode('');
      setDurationYears('');
      setSemestersPerYear('');
      setCoordinator('');
      setCoordinatorName('');
      setShowTeacherDropdown(false);
      setShowModal(true);
   };

   const openEditModal = (course) => {
      setEditMode(true);
      setCourseId(course._id);
      setName(course.name);
      setCode(course.code);
      setDurationYears(course.durationYears);
      setSemestersPerYear(course.semestersPerYear);
      setCoordinator(course.coordinator?._id || '');
      setCoordinatorName(course.coordinator ? `${course.coordinator.firstName} ${course.coordinator.lastName}` : '');
      setShowTeacherDropdown(false);
      setShowModal(true);
   };

   const openDeleteModal = (course) => {
      setSelectedCourse(course);
      setShowDeleteModal(true);
   };

   const confirmDelete = () => {
      if (selectedCourse) {
         dispatch(deleteCourse(selectedCourse._id));
      }
   };

   const closeModals = () => {
      setShowModal(false);
      setShowDeleteModal(false);
      setSelectedCourse(null);
      setShowTeacherDropdown(false);
   };

   const handleTeacherSelect = (teacher) => {
      setCoordinator(teacher._id);
      setCoordinatorName(`${teacher.firstName} ${teacher.lastName}`);
      setShowTeacherDropdown(false);
   };

   const handleCoordinatorNameChange = (e) => {
      const value = e.target.value;
      setCoordinatorName(value);

      // Clear coordinator ID if user clears the field or changes the value
      if (value === '') {
         setCoordinator('');
         setShowTeacherDropdown(false);
      } else {
         // Show dropdown when user starts typing
         setShowTeacherDropdown(true);
      }
   };

   const submitHandler = (e) => {
      e.preventDefault();
      const courseData = {
         name,
         code,
         durationYears: Number(durationYears),
         semestersPerYear: Number(semestersPerYear),
         // Always include coordinator field - either with ID or null to remove
         coordinator: (coordinator && coordinatorName.trim() !== '') ? coordinator : null
      };

      if (editMode) {
         dispatch(updateCourse({ ...courseData, _id: courseId }));
      } else {
         dispatch(createCourse(courseData));
      }
   };

   // Function to handle sorting toggle
   const handleSortToggle = () => {
      if (sortOrder === 'none') {
         setSortOrder('asc');
      } else if (sortOrder === 'asc') {
         setSortOrder('desc');
      } else {
         setSortOrder('none');
      }
   };

   // Function to get sort icon
   const getSortIcon = () => {
      switch (sortOrder) {
         case 'asc': return ArrowUp;
         case 'desc': return ArrowDown;
         default: return ArrowUpDown;
      }
   };

   // Filter and sort courses
   const filteredAndSortedCourses = courses?.filter(course => {
      const matchesSearch = course.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
         course.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
         (course.coordinator?.firstName + ' ' + course.coordinator?.lastName).toLowerCase().includes(searchTerm.toLowerCase());
      return matchesSearch;
   }).sort((a, b) => {
      if (sortOrder === 'none') return 0;

      const nameA = a.name.toLowerCase();
      const nameB = b.name.toLowerCase();

      if (sortOrder === 'asc') {
         return nameA.localeCompare(nameB);
      } else {
         return nameB.localeCompare(nameA);
      }
   }) || [];

   return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 py-36 px-6 font-inter">
         <div className="max-w-7xl mx-auto">
            {/* Header Section */}
            <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-3xl p-8 mb-8">
               <div className="flex flex-col md:flex-row items-start md:items-center justify-between">
                  <div className="flex items-center space-x-4">
                     <Link
                        to="/admin/dashboard"
                        className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-3 hover:bg-white/15 transition-all duration-300"
                     >
                        <ArrowLeft className="w-6 h-6 text-white" />
                     </Link>
                     <div>
                        <h1 className="text-4xl md:text-5xl font-bold text-white mb-2">
                           Course Management
                        </h1>
                        <p className="text-white/70">Manage all courses and programs</p>
                     </div>
                  </div>
                  <div className="mt-6 md:mt-0 flex items-center space-x-4">
                     <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl px-6 py-3">
                        <p className="text-white/80 text-sm">Total Courses</p>
                        <p className="text-white font-semibold text-xl">{courses?.length || 0}</p>
                     </div>
                  </div>
               </div>
            </div>

            {/* Error/Loading Messages */}
            {(errorDelete || errorCourses || errorCreate || errorUpdate) && (
               <div className="backdrop-blur-2xl bg-red-500/10 border border-red-400/30 rounded-2xl p-6 mb-8">
                  <div className="flex items-center space-x-3">
                     <XCircle className="w-6 h-6 text-red-400" />
                     <div>
                        <p className="text-red-300 font-semibold">Error</p>
                        <p className="text-red-200">{errorDelete || errorCourses || errorCreate || errorUpdate}</p>
                     </div>
                  </div>
               </div>
            )}

            {(loadingDelete || loadingCreate || loadingUpdate) && (
               <div className="backdrop-blur-2xl bg-blue-500/10 border border-blue-400/30 rounded-2xl p-6 mb-8">
                  <div className="flex items-center space-x-3">
                     <div className="animate-spin w-6 h-6 border-2 border-blue-400 border-t-transparent rounded-full"></div>
                     <p className="text-blue-300">
                        {loadingDelete && 'Deleting course...'}
                        {loadingCreate && 'Creating course...'}
                        {loadingUpdate && 'Updating course...'}
                     </p>
                  </div>
               </div>
            )}

            {/* Search Controls */}
            <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-3xl p-6 mb-8">
               <div className="flex flex-col md:flex-row gap-4">
                  <div className="flex-1 relative">
                     <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-white/50 z-10" />
                     <input
                        type="text"
                        placeholder="Search by course name, code, or coordinator..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-12 pr-4 py-3 backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl text-white placeholder-white/50 focus:outline-none focus:border-purple-400/50 focus:bg-white/15 transition-all"
                     />
                  </div>
                  <button
                     onClick={openCreateModal}
                     className="backdrop-blur-xl bg-purple-500/20 hover:bg-purple-500/30 border border-purple-400/30 text-purple-300 px-6 py-3 rounded-2xl font-medium transition-all duration-300 flex items-center space-x-2 cursor-pointer"
                  >
                     <Plus className="w-5 h-5" />
                     <span>Add Course</span>
                  </button>
               </div>
            </div>

            {/* Courses Table */}
            {loadingCourses ? (
               <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-3xl p-8">
                  <div className="flex items-center justify-center space-x-3">
                     <div className="animate-spin w-8 h-8 border-2 border-purple-400 border-t-transparent rounded-full"></div>
                     <p className="text-white text-lg">Loading courses...</p>
                  </div>
               </div>
            ) : (
               <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-3xl overflow-hidden">
                  <div className="overflow-x-auto">
                     <table className="w-full">
                        <thead className="bg-white/10 border-b border-white/20">
                           <tr>
                              <th className="text-center p-6 text-white font-semibold align-middle">
                                 <div className="flex items-center justify-center space-x-2">
                                    <span>Course Name</span>
                                    <button
                                       onClick={handleSortToggle}
                                       className="ml-2 p-1 rounded-lg hover:bg-white/10 transition-all duration-200"
                                       title={`Sort ${sortOrder === 'none' ? 'A-Z' : sortOrder === 'asc' ? 'Z-A' : 'None'}`}
                                    >
                                       {React.createElement(getSortIcon(), {
                                          className: `w-4 h-4 ${sortOrder !== 'none' ? 'text-purple-400' : 'text-white/60'}`
                                       })}
                                    </button>
                                 </div>
                              </th>
                              <th className="text-center p-6 text-white font-semibold align-middle">Code</th>
                              <th className="text-center p-6 text-white font-semibold align-middle">Duration</th>
                              <th className="text-center p-6 text-white font-semibold align-middle">Semesters/Year</th>
                              <th className="text-center p-6 text-white font-semibold align-middle">Coordinator</th>
                              <th className="text-center pr-8 pl-6 py-6 text-white font-semibold align-middle">Actions</th>
                           </tr>
                        </thead>
                        <tbody>
                           {filteredAndSortedCourses.map((course, index) => (
                              <tr
                                 key={course._id}
                                 className={`border-b border-white/10 hover:bg-white/5 transition-colors align-middle ${index % 2 === 0 ? 'bg-white/2' : ''
                                    }`}
                              >
                                 <td className="p-6 align-middle text-center">
                                    <span className="text-white font-medium">{course.name}</span>
                                 </td>
                                 <td className="p-6 align-middle text-center">
                                    <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full border bg-blue-500/20 text-blue-300 border-blue-400/30">
                                       <Code className="w-4 h-4" />
                                       <span className="font-medium">{course.code}</span>
                                    </div>
                                 </td>
                                 <td className="p-6 align-middle text-center">
                                    <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full border bg-green-500/20 text-green-300 border-green-400/30">
                                       <Clock className="w-4 h-4" />
                                       <span>{course.durationYears} years</span>
                                    </div>
                                 </td>
                                 <td className="p-6 align-middle text-center">
                                    <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full border bg-orange-500/20 text-orange-300 border-orange-400/30">
                                       <Calendar className="w-4 h-4" />
                                       <span>{course.semestersPerYear}</span>
                                    </div>
                                 </td>
                                 <td className="p-6 align-middle text-center">
                                    {course.coordinator ? (
                                       <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full border bg-indigo-500/20 text-indigo-300 border-indigo-400/30">
                                          <User className="w-4 h-4" />
                                          <span>{`${course.coordinator.firstName} ${course.coordinator.lastName}`}</span>
                                       </div>
                                    ) : (
                                       <span className="text-white/50">Not assigned</span>
                                    )}
                                 </td>
                                 <td className="p-6 align-middle">
                                    <div className="flex items-center justify-center space-x-2">
                                       <button
                                          onClick={() => openEditModal(course)}
                                          className="backdrop-blur-xl bg-blue-500/20 hover:bg-blue-500/30 border border-blue-400/30 text-blue-300 px-4 py-2 rounded-xl font-medium transition-all duration-300 flex items-center space-x-2 cursor-pointer"
                                       >
                                          <Edit3 className="w-4 h-4" />
                                          <span>Edit</span>
                                       </button>
                                       <button
                                          onClick={() => openDeleteModal(course)}
                                          disabled={loadingDelete}
                                          className="backdrop-blur-xl bg-red-500/20 hover:bg-red-500/30 border border-red-400/30 text-red-300 px-4 py-2 rounded-xl font-medium transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2 cursor-pointer"
                                       >
                                          <Trash2 className="w-4 h-4" />
                                          <span>Delete</span>
                                       </button>
                                    </div>
                                 </td>
                              </tr>
                           ))}
                        </tbody>
                     </table>
                  </div>

                  {filteredAndSortedCourses.length === 0 && (
                     <div className="p-12 text-center">
                        <BookOpen className="w-16 h-16 text-white/30 mx-auto mb-4" />
                        <p className="text-white/70 text-lg">No courses found</p>
                        <p className="text-white/50">Try adjusting your search criteria or create a new course</p>
                     </div>
                  )}
               </div>
            )}
         </div>

         {/* Create/Edit Course Modal */}
         {showModal && (
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
               <div className="backdrop-blur-2xl bg-white/10 border border-white/20 rounded-3xl p-8 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto relative">
                  <div className="flex items-center justify-center w-16 h-16 mx-auto mb-6 rounded-full bg-purple-500/20 border border-purple-400/30">
                     <BookOpen className="w-8 h-8 text-purple-400" />
                  </div>
                  <h3 className="text-2xl font-bold text-white text-center mb-8">
                     {editMode ? 'Edit Course' : 'Create New Course'}
                  </h3>

                  <form onSubmit={submitHandler} className="space-y-6">
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                           <label className="block text-white/80 text-sm font-medium mb-2">Course Name</label>
                           <input
                              type="text"
                              value={name}
                              onChange={(e) => setName(e.target.value)}
                              required
                              className="w-full px-4 py-3 backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:border-purple-400/50 focus:bg-white/15 transition-all"
                              placeholder="Enter course name"
                           />
                        </div>
                        <div>
                           <label className="block text-white/80 text-sm font-medium mb-2">Course Code</label>
                           <input
                              type="text"
                              value={code}
                              onChange={(e) => setCode(e.target.value)}
                              required
                              className="w-full px-4 py-3 backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:border-purple-400/50 focus:bg-white/15 transition-all"
                              placeholder="e.g., CS101"
                           />
                        </div>
                     </div>

                     <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                           <label className="block text-white/80 text-sm font-medium mb-2">Duration (Years)</label>
                           <input
                              type="number"
                              value={durationYears}
                              onChange={(e) => setDurationYears(e.target.value)}
                              required
                              min="1"
                              className="w-full px-4 py-3 backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:border-purple-400/50 focus:bg-white/15 transition-all"
                              placeholder="e.g., 4"
                           />
                        </div>
                        <div>
                           <label className="block text-white/80 text-sm font-medium mb-2">Semesters per Year</label>
                           <input
                              type="number"
                              value={semestersPerYear}
                              onChange={(e) => setSemestersPerYear(e.target.value)}
                              required
                              min="1"
                              className="w-full px-4 py-3 backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:border-purple-400/50 focus:bg-white/15 transition-all"
                              placeholder="e.g., 2"
                           />
                        </div>
                     </div>

                     <div className="relative">
                        <label className="block text-white/80 text-sm font-medium mb-2">Coordinator (Optional)</label>
                        <div className="relative">
                           <input
                              type="text"
                              value={coordinatorName}
                              onChange={handleCoordinatorNameChange}
                              onFocus={() => {
                                 // Show dropdown on focus if there's text and filtered results
                                 if (coordinatorName && filteredTeachers.length > 0) {
                                    setShowTeacherDropdown(true);
                                 }
                              }}
                              onBlur={() => {
                                 // Delay hiding dropdown to allow for clicks
                                 setTimeout(() => setShowTeacherDropdown(false), 150);
                              }}
                              className="w-full px-4 py-3 backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:border-purple-400/50 focus:bg-white/15 transition-all"
                              placeholder="Start typing teacher name, ID, or email..."
                              autoComplete="off"
                           />
                           {showTeacherDropdown && (
                              <button
                                 type="button"
                                 onClick={() => setShowTeacherDropdown(!showTeacherDropdown)}
                                 className="absolute right-3 top-1/2 transform -translate-y-1/2 text-white/50 hover:text-white transition-colors"
                              >
                                 {showTeacherDropdown ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                              </button>
                           )}
                        </div>

                        {/* Teacher Dropdown */}
                        {showTeacherDropdown && (
                           <div className="absolute z-50 w-full mt-1 backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl shadow-2xl max-h-60 overflow-y-auto">
                              {loadingTeachers ? (
                                 <div className="p-4 text-center">
                                    <div className="animate-spin w-5 h-5 border-2 border-purple-400 border-t-transparent rounded-full mx-auto mb-2"></div>
                                    <p className="text-white/70 text-sm">Loading teachers...</p>
                                 </div>
                              ) : filteredTeachers.length > 0 ? (
                                 <div className="py-2">
                                    {filteredTeachers.map((teacher) => (
                                       <button
                                          key={teacher._id}
                                          type="button"
                                          onMouseDown={() => handleTeacherSelect(teacher)}
                                          className="w-full px-4 py-3 text-left hover:bg-white/10 transition-colors focus:outline-none focus:bg-white/10 border-b border-white/5 last:border-b-0"
                                       >
                                          <div className="flex items-center space-x-3">
                                             <div className="w-8 h-8 rounded-full bg-purple-500/20 border border-purple-400/30 flex items-center justify-center">
                                                <User className="w-4 h-4 text-purple-400" />
                                             </div>
                                             <div className="flex-1 min-w-0">
                                                <p className="text-white font-medium truncate">
                                                   {teacher.firstName} {teacher.lastName}
                                                </p>
                                                <div className="flex items-center space-x-4 text-sm text-white/60">
                                                   <span>ID: {teacher.teacherId}</span>
                                                   <span className="truncate">{teacher.contactEmail}</span>
                                                </div>
                                                {teacher.department && (
                                                   <p className="text-xs text-white/50 truncate">
                                                      Dept: {teacher.department}
                                                   </p>
                                                )}
                                             </div>
                                          </div>
                                       </button>
                                    ))}
                                 </div>
                              ) : (
                                 <div className="p-4 text-center">
                                    <p className="text-white/70 text-sm">No teachers found</p>
                                    <p className="text-white/50 text-xs mt-1">Try adjusting your search</p>
                                 </div>
                              )}
                           </div>
                        )}
                     </div>

                     {/* Add spacing when dropdown is open */}
                     {showTeacherDropdown && <div className="h-64"></div>}

                     <div className="flex space-x-4 pt-4">
                        <button
                           type="button"
                           onClick={closeModals}
                           className="flex-1 backdrop-blur-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white px-6 py-3 rounded-xl font-medium transition-all duration-300 cursor-pointer"
                        >
                           Cancel
                        </button>
                        <button
                           type="submit"
                           disabled={loadingCreate || loadingUpdate}
                           className="flex-1 backdrop-blur-xl bg-purple-500/20 hover:bg-purple-500/30 border border-purple-400/30 text-purple-300 px-6 py-3 rounded-xl font-medium transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                        >
                           {loadingCreate || loadingUpdate ? 'Processing...' : editMode ? 'Update Course' : 'Create Course'}
                        </button>
                     </div>
                  </form>
               </div>
            </div>
         )}

         {/* Delete Confirmation Modal */}
         {showDeleteModal && selectedCourse && (
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
               <div className="backdrop-blur-2xl bg-white/10 border border-white/20 rounded-3xl p-8 max-w-md w-full mx-4">
                  <div className="flex items-center justify-center w-16 h-16 mx-auto mb-6 rounded-full bg-red-500/20 border border-red-400/30">
                     <Trash2 className="w-8 h-8 text-red-400" />
                  </div>
                  <h3 className="text-2xl font-bold text-white text-center mb-4">Delete Course</h3>
                  <p className="text-white/80 text-center mb-2">
                     Are you sure you want to delete this course?
                  </p>
                  <p className="text-white font-medium text-center mb-8 bg-white/10 rounded-lg p-3">
                     {selectedCourse.name} ({selectedCourse.code})
                  </p>
                  <p className="text-red-300 text-sm text-center mb-8">
                     This action cannot be undone.
                  </p>
                  <div className="flex space-x-4">
                     <button
                        onClick={closeModals}
                        className="flex-1 backdrop-blur-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white px-6 py-3 rounded-xl font-medium transition-all duration-300"
                     >
                        Cancel
                     </button>
                     <button
                        onClick={confirmDelete}
                        disabled={loadingDelete}
                        className="flex-1 backdrop-blur-xl bg-red-500/20 hover:bg-red-500/30 border border-red-400/30 text-red-300 px-6 py-3 rounded-xl font-medium transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                     >
                        {loadingDelete ? 'Deleting...' : 'Delete'}
                     </button>
                  </div>
               </div>
            </div>
         )}
      </div>
   );
};

export default AdminCourseManagement;
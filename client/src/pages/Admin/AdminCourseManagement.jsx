import React, { useEffect, useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { BookOpen, Plus, Edit3, Trash2, ArrowLeft, User, Clock, Calendar, Code, XCircle, Search, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import {
   listCourses,
   createCourse,
   updateCourse,
   deleteCourse
} from '../../redux/actions/courseActions';
import {
   COURSE_CREATE_RESET,
   COURSE_UPDATE_RESET,
   COURSE_DELETE_RESET
} from '../../redux/constants/courseConstants';
import CourseFormModal from './CourseFormModal';
import DeleteConfirmationModal from './DeleteConfirmationModal';
import Toast from '../../components/Toast';

const AdminCourseManagement = () => {
   const [showFormModal, setShowFormModal] = useState(false);
   const [showDeleteModal, setShowDeleteModal] = useState(false);
   const [editMode, setEditMode] = useState(false);
   const [selectedCourse, setSelectedCourse] = useState(null);
   const [searchTerm, setSearchTerm] = useState('');
   const [sortOrder, setSortOrder] = useState('latest');
   const [visibleToast, setVisibleToast] = useState(null);
   const [hasPerformedAction, setHasPerformedAction] = useState(false);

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

   const showToast = useCallback((type, title, message) => {
      setVisibleToast({ type, title, message });
      setTimeout(() => {
         setVisibleToast(null);
      }, 2000);
   }, []);

   useEffect(() => {
      if (userInfo && userInfo.role === 'admin') {
         dispatch(listCourses());
         dispatch({ type: COURSE_CREATE_RESET });
         dispatch({ type: COURSE_UPDATE_RESET });
         dispatch({ type: COURSE_DELETE_RESET });
      } else {
         navigate('/login');
      }
   }, [dispatch, navigate, userInfo]);

   useEffect(() => {
      return () => {
         dispatch({ type: COURSE_CREATE_RESET });
         dispatch({ type: COURSE_UPDATE_RESET });
         dispatch({ type: COURSE_DELETE_RESET });
      };
   }, [dispatch]);

   useEffect(() => {
      if (successCreate) {
         setShowFormModal(false);
         setEditMode(false);
         setSelectedCourse(null);
         dispatch(listCourses());
         if (hasPerformedAction) {
            showToast('success', 'Course Created', 'Course has been created successfully');
            setHasPerformedAction(false);
         }
         dispatch({ type: COURSE_CREATE_RESET });
      }

      if (errorCreate) {
         if (hasPerformedAction) {
            showToast('error', 'Failed to Create Course', errorCreate);
            setHasPerformedAction(false);
         }
         dispatch({ type: COURSE_CREATE_RESET });
      }
   }, [successCreate, errorCreate, hasPerformedAction, dispatch, showToast]);

   useEffect(() => {
      if (successUpdate) {
         setShowFormModal(false);
         setEditMode(false);
         setSelectedCourse(null);
         dispatch(listCourses());
         if (hasPerformedAction) {
            showToast('success', 'Course Updated', 'Course has been updated successfully');
            setHasPerformedAction(false);
         }
         dispatch({ type: COURSE_UPDATE_RESET });
      }

      if (errorUpdate) {
         if (hasPerformedAction) {
            showToast('error', 'Failed to Update Course', errorUpdate);
            setHasPerformedAction(false);
         }
         dispatch({ type: COURSE_UPDATE_RESET });
      }
   }, [successUpdate, errorUpdate, hasPerformedAction, dispatch, showToast]);

   useEffect(() => {
      if (successDelete) {
         setShowDeleteModal(false);
         setSelectedCourse(null);
         dispatch(listCourses());
         if (hasPerformedAction) {
            showToast('success', 'Course Deleted', 'Course has been deleted successfully');
            setHasPerformedAction(false);
         }
         dispatch({ type: COURSE_DELETE_RESET });
      }

      if (errorDelete) {
         if (hasPerformedAction) {
            showToast('error', 'Failed to Delete Course', errorDelete);
            setHasPerformedAction(false);
         }
         dispatch({ type: COURSE_DELETE_RESET });
      }
   }, [successDelete, errorDelete, hasPerformedAction, dispatch, showToast]);

   const openCreateModal = () => {
      setEditMode(false);
      setSelectedCourse(null);
      setShowFormModal(true);
   };

   const openEditModal = (course) => {
      setEditMode(true);
      setSelectedCourse(course);
      setShowFormModal(true);
   };

   const openDeleteModal = (course) => {
      setSelectedCourse(course);
      setShowDeleteModal(true);
   };

   const handleFormSubmit = (courseData) => {
      setHasPerformedAction(true);
      if (editMode) {
         dispatch(updateCourse(courseData));
      } else {
         dispatch(createCourse(courseData));
      }
   };

   const handleDeleteConfirm = () => {
      if (selectedCourse) {
         setHasPerformedAction(true);
         dispatch(deleteCourse(selectedCourse._id));
      }
   };

   const closeFormModal = () => {
      setShowFormModal(false);
      setSelectedCourse(null);
      setEditMode(false);
   };

   const closeDeleteModal = () => {
      setShowDeleteModal(false);
      setSelectedCourse(null);
   };

   const handleSortToggle = () => {
      if (sortOrder === 'latest') {
         setSortOrder('asc');
      } else if (sortOrder === 'asc') {
         setSortOrder('desc');
      } else {
         setSortOrder('latest');
      }
   };

   const getSortIcon = () => {
      switch (sortOrder) {
         case 'latest': return ArrowUpDown;
         case 'asc': return ArrowUp;
         case 'desc': return ArrowDown;
         default: return ArrowUpDown;
      }
   };

   const getSortTitle = () => {
      switch (sortOrder) {
         case 'latest': return 'Sort A-Z';
         case 'asc': return 'Sort Z-A';
         case 'desc': return 'Sort by Latest';
         default: return 'Sort by Latest';
      }
   };

   // Filter and sort courses
   const filteredAndSortedCourses = courses?.filter(course => {
      const matchesSearch = course.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
         course.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
         (course.coordinator?.firstName + ' ' + course.coordinator?.lastName).toLowerCase().includes(searchTerm.toLowerCase());
      return matchesSearch;
   }).sort((a, b) => {
      if (sortOrder === 'latest') {
         const dateA = new Date(a.createdAt || a._id);
         const dateB = new Date(b.createdAt || b._id);
         return dateB - dateA;
      }

      const nameA = a.name.toLowerCase();
      const nameB = b.name.toLowerCase();

      if (sortOrder === 'asc') {
         return nameA.localeCompare(nameB);
      } else if (sortOrder === 'desc') {
         return nameB.localeCompare(nameA);
      }

      return 0;
   }) || [];

   return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 py-36 px-6 font-inter">
         {/* Toast Notification */}
         {visibleToast && (
            <Toast
               type={visibleToast.type}
               title={visibleToast.title}
               message={visibleToast.message}
               onClose={() => setVisibleToast(null)}
            />
         )}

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

            {/* Loading Messages for ongoing operations */}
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

            {/* Error message for courses loading */}
            {errorCourses && (
               <div className="backdrop-blur-2xl bg-red-500/10 border border-red-400/30 rounded-2xl p-6 mb-8">
                  <div className="flex items-center space-x-3">
                     <XCircle className="w-6 h-6 text-red-400" />
                     <div>
                        <p className="text-red-300 font-semibold">Error</p>
                        <p className="text-red-200">{errorCourses}</p>
                     </div>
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
                                       title={getSortTitle()}
                                    >
                                       {React.createElement(getSortIcon(), {
                                          className: `w-4 h-4 ${sortOrder !== 'latest' ? 'text-white/60' : 'text-white/60'}`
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

         {/* Course Form Modal */}
         <CourseFormModal
            showModal={showFormModal}
            editMode={editMode}
            course={selectedCourse}
            loading={loadingCreate || loadingUpdate}
            userInfo={userInfo}
            onSubmit={handleFormSubmit}
            onCancel={closeFormModal}
         />

         {/* Delete Confirmation Modal */}
         <DeleteConfirmationModal
            showModal={showDeleteModal}
            title="Delete Course"
            message="Are you sure you want to delete this course?"
            itemName={selectedCourse ? `${selectedCourse.name} (${selectedCourse.code})` : ''}
            warningText="This action cannot be undone."
            confirmText="Delete"
            cancelText="Cancel"
            loading={loadingDelete}
            onConfirm={handleDeleteConfirm}
            onCancel={closeDeleteModal}
         />
      </div>
   );
};

export default AdminCourseManagement;
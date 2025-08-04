import React, { useEffect, useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { BookOpen, Plus, Edit3, Trash2, ArrowLeft, User, Calendar, Code, XCircle, CheckCircle, Search, UserPlus, UserMinus, ArrowUpDown, ArrowUp, ArrowDown, GraduationCap, Filter } from 'lucide-react';
import {
   listSubjects,
   createSubject,
   updateSubject,
   deleteSubject,
   assignTeacherToSubject,
   removeTeacherFromSubject,
} from '../../redux/actions/subjectActions';
import { listCourses } from '../../redux/actions/courseActions';
import { listUsers } from '../../redux/actions/userActions';
import {
   SUBJECT_CREATE_RESET,
   SUBJECT_UPDATE_RESET,
   SUBJECT_ASSIGN_TEACHER_RESET,
   SUBJECT_REMOVE_TEACHER_RESET,
} from '../../redux/constants/subjectConstants';

const AdminSubjectManagement = () => {
   const [showModal, setShowModal] = useState(false);
   const [showDeleteModal, setShowDeleteModal] = useState(false);
   const [showAssignRemoveModal, setShowAssignRemoveModal] = useState(false);
   const [showRemoveTeacherConfirm, setShowRemoveTeacherConfirm] = useState(false);
   const [teacherToRemove, setTeacherToRemove] = useState(null);
   const [editMode, setEditMode] = useState(false);
   const [subjectId, setSubjectId] = useState(null);
   const [selectedSubject, setSelectedSubject] = useState(null);
   const [name, setName] = useState('');
   const [code, setCode] = useState('');
   const [courseId, setCourseId] = useState('');
   const [semester, setSemester] = useState('');
   const [searchTerm, setSearchTerm] = useState('');
   const [sortOrder, setSortOrder] = useState('none'); // 'none', 'asc', 'desc'

   const [currentSubjectForTeacher, setCurrentSubjectForTeacher] = useState(null);
   const [selectedTeacherId, setSelectedTeacherId] = useState('');
   const [teachers, setTeachers] = useState([]);
   const [teacherSearchTerm, setTeacherSearchTerm] = useState('');
   const [isTeacherSearchOpen, setIsTeacherSearchOpen] = useState(false);

   const dispatch = useDispatch();
   const navigate = useNavigate();

   const userLogin = useSelector((state) => state.userLogin);
   const { userInfo } = userLogin;

   const subjectList = useSelector((state) => state.subjectList);
   const { loading: loadingSubjects, error: errorSubjects, subjects } = subjectList;

   const subjectCreate = useSelector((state) => state.subjectCreate);
   const { loading: loadingCreate, error: errorCreate, success: successCreate } = subjectCreate;

   const subjectUpdate = useSelector((state) => state.subjectUpdate);
   const { loading: loadingUpdate, error: errorUpdate, success: successUpdate } = subjectUpdate;

   const subjectDelete = useSelector((state) => state.subjectDelete);
   const { loading: loadingDelete, error: errorDelete, success: successDelete } = subjectDelete;

   const subjectAssignTeacher = useSelector((state) => state.subjectAssignTeacher);
   const { loading: loadingAssign, error: errorAssign, success: successAssign } = subjectAssignTeacher;

   const subjectRemoveTeacher = useSelector((state) => state.subjectRemoveTeacher);
   const { loading: loadingRemove, error: errorRemove, success: successRemove } = subjectRemoveTeacher;

   const courseList = useSelector((state) => state.courseList);
   const { courses } = courseList;

   const userList = useSelector((state) => state.userList);
   const { users: allUsers } = userList;

   // Fetch initial data (subjects, courses, teachers)
   const fetchInitialData = useCallback(() => {
      if (userInfo && userInfo.role === 'admin') {
         dispatch(listSubjects());
         dispatch(listCourses());
         dispatch(listUsers());
      } else {
         navigate('/login');
      }
   }, [dispatch, navigate, userInfo]);

   useEffect(() => {
      fetchInitialData();
   }, [fetchInitialData]);

   // Refetch subjects after successful CRUD/assign/remove operations
   useEffect(() => {
      if (successCreate || successUpdate || successDelete || successAssign || successRemove) {
         setShowModal(false);
         setShowDeleteModal(false);
         setShowAssignRemoveModal(false);
         setShowRemoveTeacherConfirm(false);
         setEditMode(false);
         setSubjectId(null);
         setSelectedSubject(null);
         setName('');
         setCode('');
         setCourseId('');
         setSemester('');
         setSelectedTeacherId('');
         setCurrentSubjectForTeacher(null);
         setTeacherToRemove(null);

         dispatch(listSubjects());
         dispatch({ type: SUBJECT_CREATE_RESET });
         dispatch({ type: SUBJECT_UPDATE_RESET });
         dispatch({ type: SUBJECT_ASSIGN_TEACHER_RESET });
         dispatch({ type: SUBJECT_REMOVE_TEACHER_RESET });
      }
   }, [dispatch, successCreate, successUpdate, successDelete, successAssign, successRemove]);

   useEffect(() => {
      if (allUsers && allUsers.length > 0) {
         const verifiedTeachers = allUsers.filter(user => user.role === 'teacher' && user.isVerified && user.profile);
         setTeachers(verifiedTeachers.map(user => user.profile));
         if (verifiedTeachers.length > 0) {
            setSelectedTeacherId(verifiedTeachers[0].profile._id);
         }
      }
   }, [allUsers]);

   // Close teacher search when clicking outside
   useEffect(() => {
      const handleClickOutside = (event) => {
         if (isTeacherSearchOpen && !event.target.closest('.teacher-search')) {
            setIsTeacherSearchOpen(false);
         }
      };

      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
   }, [isTeacherSearchOpen]);

   const openCreateModal = () => {
      setEditMode(false);
      setSubjectId(null);
      setName('');
      setCode('');
      setCourseId(courses.length > 0 ? courses[0]._id : '');
      setSemester('');
      setShowModal(true);
   };

   const openEditModal = (subject) => {
      setEditMode(true);
      setSubjectId(subject._id);
      setName(subject.name);
      setCode(subject.code);
      setCourseId(subject.course._id);
      setSemester(subject.semester);
      setShowModal(true);
   };

   const openDeleteModal = (subject) => {
      setSelectedSubject(subject);
      setShowDeleteModal(true);
   };

   const openAssignRemoveModal = (subject) => {
      setCurrentSubjectForTeacher(subject);
      setShowAssignRemoveModal(true);
      setSelectedTeacherId('');
      setTeacherSearchTerm('');
      setIsTeacherSearchOpen(false);
   };

   const openRemoveTeacherConfirm = (teacher) => {
      setTeacherToRemove(teacher);
      setShowRemoveTeacherConfirm(true);
   };

   const confirmDelete = () => {
      if (selectedSubject) {
         dispatch(deleteSubject(selectedSubject._id));
      }
   };

   const confirmRemoveTeacher = () => {
      if (currentSubjectForTeacher && teacherToRemove) {
         dispatch(removeTeacherFromSubject(currentSubjectForTeacher._id, teacherToRemove._id));
      }
   };

   const closeModals = () => {
      setShowModal(false);
      setShowDeleteModal(false);
      setShowAssignRemoveModal(false);
      setShowRemoveTeacherConfirm(false);
      setSelectedSubject(null);
      setCurrentSubjectForTeacher(null);
      setTeacherToRemove(null);
      setTeacherSearchTerm('');
      setIsTeacherSearchOpen(false);
   };

   const submitHandler = (e) => {
      e.preventDefault();
      const subjectData = { name, code, courseId, semester: Number(semester) };

      if (editMode) {
         dispatch(updateSubject({ ...subjectData, _id: subjectId }));
      } else {
         dispatch(createSubject(subjectData));
      }
   };

   const assignTeacherHandler = () => {
      if (currentSubjectForTeacher && selectedTeacherId) {
         dispatch(assignTeacherToSubject(currentSubjectForTeacher._id, selectedTeacherId));
      }
   };

   const handleTeacherSelect = (teacher) => {
      setSelectedTeacherId(teacher._id);
      setTeacherSearchTerm(`${teacher.firstName} ${teacher.lastName} (${teacher.teacherId})`);
      setIsTeacherSearchOpen(false);
   };

   const handleTeacherSearchChange = (value) => {
      setTeacherSearchTerm(value);
      setSelectedTeacherId('');
      setIsTeacherSearchOpen(true);
   };

   const getFilteredTeachers = () => {
      if (!teacherSearchTerm.trim()) return teachers;
      
      return teachers.filter(teacher => {
         const fullName = `${teacher.firstName} ${teacher.lastName}`.toLowerCase();
         const teacherId = teacher.teacherId?.toLowerCase() || '';
         const searchLower = teacherSearchTerm.toLowerCase();
         
         return fullName.includes(searchLower) || teacherId.includes(searchLower);
      });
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

   // Filter and sort subjects
   const filteredAndSortedSubjects = subjects?.filter(subject => {
      const matchesSearch = subject.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
         subject.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
         subject.course?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
         subject.course?.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
         subject.assignedTeachers?.some(teacher =>
            `${teacher.firstName} ${teacher.lastName}`.toLowerCase().includes(searchTerm.toLowerCase())
         );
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
                           Subject Management
                        </h1>
                        <p className="text-white/70">Manage all subjects and teacher assignments</p>
                     </div>
                  </div>
                  <div className="mt-6 md:mt-0 flex items-center space-x-4">
                     <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl px-6 py-3">
                        <p className="text-white/80 text-sm">Total Subjects</p>
                        <p className="text-white font-semibold text-xl">{subjects?.length || 0}</p>
                     </div>
                  </div>
               </div>
            </div>

            {/* Error/Loading Messages */}
            {(errorDelete || errorSubjects || errorCreate || errorUpdate || errorAssign || errorRemove) && (
               <div className="backdrop-blur-2xl bg-red-500/10 border border-red-400/30 rounded-2xl p-6 mb-8">
                  <div className="flex items-center space-x-3">
                     <XCircle className="w-6 h-6 text-red-400" />
                     <div>
                        <p className="text-red-300 font-semibold">Error</p>
                        <p className="text-red-200">{errorDelete || errorSubjects || errorCreate || errorUpdate || errorAssign || errorRemove}</p>
                     </div>
                  </div>
               </div>
            )}

            {(loadingDelete || loadingCreate || loadingUpdate || loadingAssign || loadingRemove) && (
               <div className="backdrop-blur-2xl bg-blue-500/10 border border-blue-400/30 rounded-2xl p-6 mb-8">
                  <div className="flex items-center space-x-3">
                     <div className="animate-spin w-6 h-6 border-2 border-blue-400 border-t-transparent rounded-full"></div>
                     <p className="text-blue-300">
                        {loadingDelete && 'Deleting subject...'}
                        {loadingCreate && 'Creating subject...'}
                        {loadingUpdate && 'Updating subject...'}
                        {loadingAssign && 'Assigning teacher...'}
                        {loadingRemove && 'Removing teacher...'}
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
                        placeholder="Search by subject name, code, course name/code, or teacher..."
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
                     <span>Add Subject</span>
                  </button>
               </div>
            </div>

            {/* Subjects Table */}
            {loadingSubjects ? (
               <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-3xl p-8">
                  <div className="flex items-center justify-center space-x-3">
                     <div className="animate-spin w-8 h-8 border-2 border-purple-400 border-t-transparent rounded-full"></div>
                     <p className="text-white text-lg">Loading subjects...</p>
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
                                    <span>Subject Name</span>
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
                              <th className="text-center p-6 text-white font-semibold align-middle">Course</th>
                              <th className="text-center p-6 text-white font-semibold align-middle">Semester</th>
                              <th className="text-center p-6 text-white font-semibold align-middle">Assigned Teachers</th>
                              <th className="text-center pr-8 pl-6 py-6 text-white font-semibold align-middle">Actions</th>
                           </tr>
                        </thead>
                        <tbody>
                           {filteredAndSortedSubjects.map((subject, index) => (
                              <tr
                                 key={subject._id}
                                 className={`border-b border-white/10 hover:bg-white/5 transition-colors align-middle ${index % 2 === 0 ? 'bg-white/2' : ''
                                    }`}
                              >
                                 <td className="p-6 align-middle text-center">
                                    <span className="text-white font-medium">{subject.name}</span>
                                 </td>
                                 <td className="p-6 align-middle text-center">
                                    <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full border bg-blue-500/20 text-blue-300 border-blue-400/30">
                                       <Code className="w-4 h-4" />
                                       <span className="font-medium">{subject.code}</span>
                                    </div>
                                 </td>
                                 <td className="p-6 align-middle text-center">
                                    <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full border bg-green-500/20 text-green-300 border-green-400/30">
                                       <GraduationCap className="w-4 h-4" />
                                       <span>{subject.course ? `${subject.course.name}` : 'N/A'}</span>
                                    </div>
                                 </td>
                                 <td className="p-6 align-middle text-center">
                                    <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full border bg-orange-500/20 text-orange-300 border-orange-400/30 min-w-[100px]">
                                       <Calendar className="w-4 h-4" />
                                       <span>Sem {subject.semester}</span>
                                    </div>
                                 </td>
                                 <td className="p-6 align-middle text-center">
                                    {subject.assignedTeachers && subject.assignedTeachers.length > 0 ? (
                                       <div className="flex flex-wrap justify-center gap-1">
                                          {subject.assignedTeachers.map((teacher, idx) => (
                                             <div key={idx} className="inline-flex items-center space-x-2 px-3 py-1 rounded-full border bg-indigo-500/20 text-indigo-300 border-indigo-400/30">
                                                <User className="w-4 h-4" />
                                                <span>{`${teacher.firstName} ${teacher.lastName}`}</span>
                                             </div>
                                          ))}
                                       </div>
                                    ) : (
                                       <span className="text-white/50">Not assigned</span>
                                    )}
                                 </td>
                                 <td className="p-6 align-middle">
                                    <div className="flex items-center justify-center space-x-2">
                                       <div className="relative group">
                                          <button
                                             onClick={() => openEditModal(subject)}
                                             className="backdrop-blur-xl bg-blue-500/20 hover:bg-blue-500/30 border border-blue-400/30 text-blue-300 w-20 h-10 rounded-xl font-medium transition-all duration-300 flex items-center justify-center cursor-pointer text-sm"
                                          >
                                             <Edit3 className="w-4 h-4" />
                                          </button>
                                          <div className="absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 px-3 py-2 backdrop-blur-xl bg-white/20 border border-white/20 text-white text-sm rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50">
                                             Edit Subject
                                             <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-white/20"></div>
                                          </div>
                                       </div>
                                       <div className="relative group">
                                          <button
                                             onClick={() => openAssignRemoveModal(subject)}
                                             className="backdrop-blur-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/30 text-emerald-300 w-20 h-10 rounded-xl font-medium transition-all duration-300 flex items-center justify-center cursor-pointer text-sm"
                                          >
                                             <UserPlus className="w-4 h-4" />
                                          </button>
                                          <div className="absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 px-3 py-2 backdrop-blur-xl bg-white/20 border border-white/20 text-white text-sm rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50">
                                             Manage Teachers
                                             <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-white/20"></div>
                                          </div>
                                       </div>
                                       <div className="relative group">
                                          <button
                                             onClick={() => openDeleteModal(subject)}
                                             disabled={loadingDelete}
                                             className="backdrop-blur-xl bg-red-500/20 hover:bg-red-500/30 border border-red-400/30 text-red-300 w-20 h-10 rounded-xl font-medium transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center cursor-pointer text-sm"
                                          >
                                             <Trash2 className="w-4 h-4" />
                                          </button>
                                          <div className="absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 px-3 py-2 backdrop-blur-xl bg-white/20 border border-white/20 text-white text-sm rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50">
                                             Delete Subject
                                             <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-white/20"></div>
                                          </div>
                                       </div>
                                    </div>
                                 </td>
                              </tr>
                           ))}
                        </tbody>
                     </table>
                  </div>

                  {filteredAndSortedSubjects.length === 0 && (
                     <div className="p-12 text-center">
                        <BookOpen className="w-16 h-16 text-white/30 mx-auto mb-4" />
                        <p className="text-white/70 text-lg">No subjects found</p>
                        <p className="text-white/50">Try adjusting your search criteria or create a new subject</p>
                     </div>
                  )}
               </div>
            )}
         </div>

         {/* Create/Edit Subject Modal */}
         {showModal && (
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
               <div className="backdrop-blur-2xl bg-white/10 border border-white/20 rounded-3xl p-8 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto relative">
                  <div className="flex items-center justify-center w-16 h-16 mx-auto mb-6 rounded-full bg-purple-500/20 border border-purple-400/30">
                     <BookOpen className="w-8 h-8 text-purple-400" />
                  </div>
                  <h3 className="text-2xl font-bold text-white text-center mb-8">
                     {editMode ? 'Edit Subject' : 'Create New Subject'}
                  </h3>

                  <form onSubmit={submitHandler} className="space-y-6">
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                           <label className="block text-white/80 text-sm font-medium mb-2">Subject Name</label>
                           <input
                              type="text"
                              value={name}
                              onChange={(e) => setName(e.target.value)}
                              required
                              className="w-full px-4 py-3 backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:border-purple-400/50 focus:bg-white/15 transition-all"
                              placeholder="Enter subject name"
                           />
                        </div>
                        <div>
                           <label className="block text-white/80 text-sm font-medium mb-2">Subject Code</label>
                           <input
                              type="text"
                              value={code}
                              onChange={(e) => setCode(e.target.value)}
                              required
                              className="w-full px-4 py-3 backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:border-purple-400/50 focus:bg-white/15 transition-all"
                              placeholder="e.g., MATH101"
                           />
                        </div>
                     </div>

                     <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                           <label className="block text-white/80 text-sm font-medium mb-2">Course</label>
                           <select
                              value={courseId}
                              onChange={(e) => setCourseId(e.target.value)}
                              required
                              className="w-full px-4 py-3 backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl text-white focus:outline-none focus:border-purple-400/50 focus:bg-white/15 transition-all"
                           >
                              {courses.length === 0 ? (
                                 <option value="">Loading courses...</option>
                              ) : (
                                 courses.map((c) => (
                                    <option key={c._id} value={c._id} className="bg-slate-800 text-white">
                                       {c.name} ({c.code})
                                    </option>
                                 ))
                              )}
                           </select>
                        </div>
                        <div>
                           <label className="block text-white/80 text-sm font-medium mb-2">Semester</label>
                           <input
                              type="number"
                              value={semester}
                              onChange={(e) => setSemester(e.target.value)}
                              required
                              min="1"
                              className="w-full px-4 py-3 backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:border-purple-400/50 focus:bg-white/15 transition-all"
                              placeholder="e.g., 1"
                           />
                        </div>
                     </div>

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
                           {loadingCreate || loadingUpdate ? 'Processing...' : editMode ? 'Update Subject' : 'Create Subject'}
                        </button>
                     </div>
                  </form>
               </div>
            </div>
         )}

         {/* Delete Confirmation Modal */}
         {showDeleteModal && selectedSubject && (
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
               <div className="backdrop-blur-2xl bg-white/10 border border-white/20 rounded-3xl p-8 max-w-md w-full mx-4">
                  <div className="flex items-center justify-center w-16 h-16 mx-auto mb-6 rounded-full bg-red-500/20 border border-red-400/30">
                     <Trash2 className="w-8 h-8 text-red-400" />
                  </div>
                  <h3 className="text-2xl font-bold text-white text-center mb-4">Delete Subject</h3>
                  <p className="text-white/80 text-center mb-2">
                     Are you sure you want to delete this subject?
                  </p>
                  <p className="text-white font-medium text-center mb-8 bg-white/10 rounded-lg p-3">
                     {selectedSubject.name} ({selectedSubject.code})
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

         {/* Teacher Assignment Modal */}
         {showAssignRemoveModal && currentSubjectForTeacher && (
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
               <div className="backdrop-blur-2xl bg-white/10 border border-white/20 rounded-3xl p-8 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
                  <div className="flex items-center justify-center w-16 h-16 mx-auto mb-6 rounded-full bg-emerald-500/20 border border-emerald-400/30">
                     <UserPlus className="w-8 h-8 text-emerald-400" />
                  </div>
                  <h3 className="text-2xl font-bold text-white text-center mb-4">
                     Manage Teachers for "{currentSubjectForTeacher.name}"
                  </h3>

                  <div className="space-y-6">
                     <div>
                        <label className="block text-white/80 text-sm font-medium mb-2">Search Teacher</label>
                        <div className="relative teacher-search z-30">
                           <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-white/50 pointer-events-none z-10" />
                           <input
                              type="text"
                              value={teacherSearchTerm}
                              onChange={(e) => handleTeacherSearchChange(e.target.value)}
                              onFocus={() => setIsTeacherSearchOpen(true)}
                              placeholder="Search by teacher name or teacher ID..."
                              className="w-full pl-12 pr-4 py-3 backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl text-white placeholder-white/50 focus:outline-none focus:border-purple-400/50 focus:bg-white/15 transition-all"
                           />
                           {/* Search Results Dropdown */}
                           {isTeacherSearchOpen && (
                              <div className="absolute top-full mt-2 w-full z-50">
                                 <div className="bg-white/20 backdrop-blur-xl border border-white/30 rounded-2xl p-2 shadow-2xl max-h-60 overflow-y-auto">
                                    {getFilteredTeachers().length === 0 ? (
                                       <div className="p-3 text-white/60 text-center">
                                          {teacherSearchTerm.trim() ? 'No teachers found' : 'No verified teachers available'}
                                       </div>
                                    ) : (
                                       getFilteredTeachers().map((teacher) => (
                                          <div
                                             key={teacher._id}
                                             onClick={() => handleTeacherSelect(teacher)}
                                             className="p-3 text-white rounded-xl cursor-pointer hover:bg-white/20 transition-all duration-200 flex items-center justify-between"
                                          >
                                             <div>
                                                <div className="font-medium">{teacher.firstName} {teacher.lastName}</div>
                                                <div className="text-sm text-white/60">ID: {teacher.teacherId}</div>
                                             </div>
                                             <div className="w-8 h-8 rounded-full bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center">
                                                <User className="w-4 h-4 text-indigo-400" />
                                             </div>
                                          </div>
                                       ))
                                    )}
                                 </div>
                              </div>
                           )}
                        </div>
                     </div>

                     <div className="flex space-x-4">
                        <button
                           onClick={assignTeacherHandler}
                           disabled={loadingAssign || loadingRemove || !selectedTeacherId}
                           className="flex-1 backdrop-blur-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/30 text-emerald-300 px-6 py-3 rounded-xl font-medium transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                        >
                           <UserPlus className="w-5 h-5" />
                           <span>Assign Teacher</span>
                        </button>
                     </div>

                     {/* Currently Assigned Teachers */}
                     <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-6">
                        <h4 className="text-lg font-semibold text-white mb-4 flex items-center space-x-2">
                           <User className="w-5 h-5 text-purple-400" />
                           <span>Currently Assigned Teachers</span>
                        </h4>
                        {currentSubjectForTeacher.assignedTeachers && currentSubjectForTeacher.assignedTeachers.length > 0 ? (
                           <div className="space-y-3">
                              {currentSubjectForTeacher.assignedTeachers.map(teacher => (
                                 <div key={teacher._id} className="flex items-center space-x-3 p-3 backdrop-blur-xl bg-white/5 border border-white/10 rounded-xl">
                                    <div className="w-10 h-10 rounded-full bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center">
                                       <User className="w-5 h-5 text-indigo-400" />
                                    </div>
                                    <div className="flex-1">
                                       <p className="text-white font-medium">{teacher.firstName} {teacher.lastName}</p>
                                       <p className="text-white/60 text-sm">ID: {teacher.teacherId}</p>
                                    </div>
                                    <div className="relative group">
                                       <button
                                          onClick={() => openRemoveTeacherConfirm(teacher)}
                                          disabled={loadingAssign || loadingRemove}
                                          className="backdrop-blur-xl bg-red-500/20 hover:bg-red-500/30 border border-red-400/30 text-red-300 w-10 h-10 rounded-xl font-medium transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                                       >
                                          <UserMinus className="w-4 h-4" />
                                       </button>
                                       <div className="absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 px-3 py-2 backdrop-blur-xl bg-white/20 border border-white/20 text-white text-sm rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50">
                                          Remove Teacher
                                          <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-white/20"></div>
                                       </div>
                                    </div>
                                 </div>
                              ))}
                           </div>
                        ) : (
                           <div className="text-center py-8">
                              <User className="w-12 h-12 text-white/30 mx-auto mb-3" />
                              <p className="text-white/70">No teachers assigned yet</p>
                              <p className="text-white/50 text-sm">Select a teacher above to assign them to this subject</p>
                           </div>
                        )}
                     </div>

                     <div className="flex space-x-4 pt-4">
                        <button
                           type="button"
                           onClick={closeModals}
                           className="w-full backdrop-blur-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white px-6 py-3 rounded-xl font-medium transition-all duration-300 cursor-pointer"
                        >
                           Close
                        </button>
                     </div>
                  </div>
               </div>
            </div>
         )}

         {/* Remove Teacher Confirmation Modal */}
         {showRemoveTeacherConfirm && teacherToRemove && (
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
               <div className="backdrop-blur-2xl bg-white/10 border border-white/20 rounded-3xl p-8 max-w-md w-full mx-4">
                  <div className="flex items-center justify-center w-16 h-16 mx-auto mb-6 rounded-full bg-red-500/20 border border-red-400/30">
                     <UserMinus className="w-8 h-8 text-red-400" />
                  </div>
                  <h3 className="text-2xl font-bold text-white text-center mb-4">Remove Teacher</h3>
                  <p className="text-white/80 text-center mb-2">
                     Are you sure you want to remove this teacher from the subject?
                  </p>
                  <div className="text-center mb-8 bg-white/10 rounded-lg p-4">
                     <p className="text-white font-medium">
                        {teacherToRemove.firstName} {teacherToRemove.lastName}
                     </p>
                     <p className="text-white/60 text-sm">ID: {teacherToRemove.teacherId}</p>
                     <p className="text-white/80 text-sm mt-2">
                        from "{currentSubjectForTeacher?.name}"
                     </p>
                  </div>
                  <p className="text-red-300 text-sm text-center mb-8">
                     This teacher will no longer have access to this subject.
                  </p>
                  <div className="flex space-x-4">
                     <button
                        onClick={() => setShowRemoveTeacherConfirm(false)}
                        className="flex-1 backdrop-blur-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white px-6 py-3 rounded-xl font-medium transition-all duration-300"
                     >
                        Cancel
                     </button>
                     <button
                        onClick={confirmRemoveTeacher}
                        disabled={loadingRemove}
                        className="flex-1 backdrop-blur-xl bg-red-500/20 hover:bg-red-500/30 border border-red-400/30 text-red-300 px-6 py-3 rounded-xl font-medium transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                     >
                        {loadingRemove ? 'Removing...' : 'Remove Teacher'}
                     </button>
                  </div>
               </div>
            </div>
         )}
      </div>
   );
};

export default AdminSubjectManagement;
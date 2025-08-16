import React, { useEffect, useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { BookOpen, Plus, Edit3, Trash2, ArrowLeft, User, Calendar, Code, XCircle, Search, UserPlus, ArrowUpDown, ArrowUp, ArrowDown, GraduationCap } from 'lucide-react';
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
import SubjectModal from './SubjectModal';
import TeacherManagementModal from './TeacherManagementModal';
import DeleteConfirmationModal from './DeleteConfirmationModal';
import Toast from '../../components/Toast';

const AdminSubjectManagement = () => {
   const [showSubjectModal, setShowSubjectModal] = useState(false);
   const [showDeleteModal, setShowDeleteModal] = useState(false);
   const [showTeacherModal, setShowTeacherModal] = useState(false);

   const [editMode, setEditMode] = useState(false);
   const [subjectId, setSubjectId] = useState(null);
   const [selectedSubject, setSelectedSubject] = useState(null);
   const [name, setName] = useState('');
   const [code, setCode] = useState('');
   const [courseId, setCourseId] = useState('');
   const [semester, setSemester] = useState('');

   const [searchTerm, setSearchTerm] = useState('');
   const [sortOrder, setSortOrder] = useState('date');
   const [visibleToast, setVisibleToast] = useState(null);
   const [hasPerformedAction, setHasPerformedAction] = useState(false);

   const [teachers, setTeachers] = useState([]);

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

   const showToast = useCallback((type, title, message) => {
      setVisibleToast({ type, title, message });
      setTimeout(() => {
         setVisibleToast(null);
      }, 2000);
   }, []);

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
      dispatch({ type: SUBJECT_CREATE_RESET });
      dispatch({ type: SUBJECT_UPDATE_RESET });
      dispatch({ type: SUBJECT_ASSIGN_TEACHER_RESET });
      dispatch({ type: SUBJECT_REMOVE_TEACHER_RESET });
   }, [fetchInitialData, dispatch]);

   useEffect(() => {
      return () => {
         dispatch({ type: SUBJECT_CREATE_RESET });
         dispatch({ type: SUBJECT_UPDATE_RESET });
         dispatch({ type: SUBJECT_ASSIGN_TEACHER_RESET });
         dispatch({ type: SUBJECT_REMOVE_TEACHER_RESET });
      };
   }, [dispatch]);

   useEffect(() => {
      if (successCreate) {
         setShowSubjectModal(false);
         resetForm();
         dispatch(listSubjects());
         if (hasPerformedAction) {
            showToast('success', 'Subject Created', 'Subject has been created successfully');
            setHasPerformedAction(false);
         }
         dispatch({ type: SUBJECT_CREATE_RESET });
      }

      if (errorCreate) {
         if (hasPerformedAction) {
            showToast('error', 'Failed to Create Subject', errorCreate);
            setHasPerformedAction(false);
         }
         dispatch({ type: SUBJECT_CREATE_RESET });
      }
   }, [successCreate, errorCreate, hasPerformedAction, dispatch, showToast]);

   useEffect(() => {
      if (successUpdate) {
         setShowSubjectModal(false);
         resetForm();
         dispatch(listSubjects());
         if (hasPerformedAction) {
            showToast('success', 'Subject Updated', 'Subject has been updated successfully');
            setHasPerformedAction(false);
         }
         dispatch({ type: SUBJECT_UPDATE_RESET });
      }

      if (errorUpdate) {
         if (hasPerformedAction) {
            showToast('error', 'Failed to Update Subject', errorUpdate);
            setHasPerformedAction(false);
         }
         dispatch({ type: SUBJECT_UPDATE_RESET });
      }
   }, [successUpdate, errorUpdate, hasPerformedAction, dispatch, showToast]);

   useEffect(() => {
      if (successDelete) {
         setShowDeleteModal(false);
         setSelectedSubject(null);
         dispatch(listSubjects());
         if (hasPerformedAction) {
            showToast('success', 'Subject Deleted', 'Subject has been deleted successfully');
            setHasPerformedAction(false);
         }
      }

      if (errorDelete) {
         if (hasPerformedAction) {
            showToast('error', 'Failed to Delete Subject', errorDelete);
            setHasPerformedAction(false);
         }
      }
   }, [successDelete, errorDelete, hasPerformedAction, dispatch, showToast]);

   useEffect(() => {
      if (successAssign) {
         setShowTeacherModal(false);
         setSelectedSubject(null);
         dispatch(listSubjects());
         if (hasPerformedAction) {
            showToast('success', 'Teacher Assigned', 'Teacher has been assigned to subject successfully');
            setHasPerformedAction(false);
         }
         dispatch({ type: SUBJECT_ASSIGN_TEACHER_RESET });
      }

      if (errorAssign) {
         if (hasPerformedAction) {
            showToast('error', 'Failed to Assign Teacher', errorAssign);
            setHasPerformedAction(false);
         }
         dispatch({ type: SUBJECT_ASSIGN_TEACHER_RESET });
      }
   }, [successAssign, errorAssign, hasPerformedAction, dispatch, showToast]);

   useEffect(() => {
      if (successRemove) {
         setShowTeacherModal(false);
         setSelectedSubject(null);
         dispatch(listSubjects());
         if (hasPerformedAction) {
            showToast('success', 'Teacher Removed', 'Teacher has been removed from subject successfully');
            setHasPerformedAction(false);
         }
         dispatch({ type: SUBJECT_REMOVE_TEACHER_RESET });
      }

      if (errorRemove) {
         if (hasPerformedAction) {
            showToast('error', 'Failed to Remove Teacher', errorRemove);
            setHasPerformedAction(false);
         }
         dispatch({ type: SUBJECT_REMOVE_TEACHER_RESET });
      }
   }, [successRemove, errorRemove, hasPerformedAction, dispatch, showToast]);

   useEffect(() => {
      if (allUsers && allUsers.length > 0) {
         const verifiedTeachers = allUsers.filter(user => user.role === 'teacher' && user.isVerified && user.profile);
         setTeachers(verifiedTeachers.map(user => user.profile));
      }
   }, [allUsers]);

   const resetForm = () => {
      setEditMode(false);
      setSubjectId(null);
      setSelectedSubject(null);
      setName('');
      setCode('');
      setCourseId('');
      setSemester('');
   };

   const openCreateModal = () => {
      resetForm();
      setCourseId(courses.length > 0 ? courses[0]._id : '');
      setShowSubjectModal(true);
   };

   const openEditModal = (subject) => {
      setEditMode(true);
      setSubjectId(subject._id);
      setName(subject.name);
      setCode(subject.code);
      setCourseId(subject.course._id);
      setSemester(subject.semester);
      setShowSubjectModal(true);
   };

   const openDeleteModal = (subject) => {
      setSelectedSubject(subject);
      setShowDeleteModal(true);
   };

   const openTeacherModal = (subject) => {
      setSelectedSubject(subject);
      setShowTeacherModal(true);
   };

   const closeModals = () => {
      setShowSubjectModal(false);
      setShowDeleteModal(false);
      setShowTeacherModal(false);
      setSelectedSubject(null);
   };

   const handleSubjectSubmit = (subjectData) => {
      setHasPerformedAction(true);
      if (editMode) {
         dispatch(updateSubject({ ...subjectData, _id: subjectId }));
      } else {
         dispatch(createSubject(subjectData));
      }
   };

   const confirmDelete = () => {
      if (selectedSubject) {
         setHasPerformedAction(true);
         dispatch(deleteSubject(selectedSubject._id));
      }
   };

   const handleAssignTeacher = (subjectId, teacherId) => {
      setHasPerformedAction(true);
      dispatch(assignTeacherToSubject(subjectId, teacherId));
   };

   const handleRemoveTeacher = (subjectId, teacherId) => {
      setHasPerformedAction(true);
      dispatch(removeTeacherFromSubject(subjectId, teacherId));
   };

   const handleSortToggle = () => {
      if (sortOrder === 'date') {
         setSortOrder('asc');
      } else if (sortOrder === 'asc') {
         setSortOrder('desc');
      } else {
         setSortOrder('date');
      }
   };

   const getSortIcon = () => {
      switch (sortOrder) {
         case 'asc': return ArrowUp;
         case 'desc': return ArrowDown;
         default: return ArrowUpDown;
      }
   };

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
      if (sortOrder === 'date') {
         const dateA = new Date(a.createdAt || a._id);
         const dateB = new Date(b.createdAt || b._id);
         return dateB - dateA;
      } else if (sortOrder === 'asc') {
         const nameA = a.name.toLowerCase();
         const nameB = b.name.toLowerCase();
         return nameA.localeCompare(nameB);
      } else if (sortOrder === 'desc') {
         const nameA = a.name.toLowerCase();
         const nameB = b.name.toLowerCase();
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

            {/* Loading Messages for ongoing operations */}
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

            {/* Error message for subjects loading */}
            {errorSubjects && (
               <div className="backdrop-blur-2xl bg-red-500/10 border border-red-400/30 rounded-2xl p-6 mb-8">
                  <div className="flex items-center space-x-3">
                     <XCircle className="w-6 h-6 text-red-400" />
                     <div>
                        <p className="text-red-300 font-semibold">Error</p>
                        <p className="text-red-200">{errorSubjects}</p>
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
                  <div className="w-full">
                     <table className="w-full table-auto">
                        <thead className="bg-white/10 border-b border-white/20">
                           <tr>
                              <th className="text-center p-6 text-white font-semibold align-middle min-w-[200px] first:rounded-tl-3xl">
                                 <div className="flex items-center justify-center space-x-2">
                                    <span>Subject Name</span>
                                    <button
                                       onClick={handleSortToggle}
                                       className="ml-2 p-1 rounded-lg hover:bg-white/10 transition-all duration-200"
                                       title={`Sort ${sortOrder === 'none' ? 'A-Z' : sortOrder === 'asc' ? 'Z-A' : 'None'}`}
                                    >
                                       {React.createElement(getSortIcon(), {
                                          className: `w-4 h-4 ${sortOrder !== 'none' ? 'text-white/60' : 'text-white/60'}`
                                       })}
                                    </button>
                                 </div>
                              </th>
                              <th className="text-center p-6 text-white font-semibold align-middle min-w-[120px]">Code</th>
                              <th className="text-center p-6 text-white font-semibold align-middle min-w-[150px]">Course</th>
                              <th className="text-center p-6 text-white font-semibold align-middle min-w-[100px]">Semester</th>
                              <th className="text-center p-6 text-white font-semibold align-middle min-w-[200px]">Assigned Teachers</th>
                              <th className="text-center pr-8 pl-6 py-6 text-white font-semibold align-middle min-w-[150px] last:rounded-tr-3xl">Actions</th>
                           </tr>
                        </thead>
                        <tbody>
                           {filteredAndSortedSubjects.map((subject, index) => {
                              const isLastRow = index === filteredAndSortedSubjects.length - 1;
                              return (
                                 <tr
                                    key={subject._id}
                                    className={`border-b border-white/10 hover:bg-white/5 transition-colors align-middle ${index % 2 === 0 ? 'bg-white/2' : ''} ${isLastRow ? 'border-b-0' : ''}`}
                                 >
                                    <td className={`p-6 align-middle text-center ${isLastRow ? 'rounded-bl-3xl' : ''}`}>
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
                                    <td className="p-6 align-middle text-center max-w-[250px]">
                                       {subject.assignedTeachers && subject.assignedTeachers.length > 0 ? (
                                          <div className="flex flex-col items-center gap-2">
                                             {subject.assignedTeachers.map((teacher, idx) => (
                                                <div key={idx} className="inline-flex items-center space-x-2 px-3 py-1 rounded-full border bg-indigo-500/20 text-indigo-300 border-indigo-400/30 whitespace-nowrap">
                                                   <User className="w-4 h-4" />
                                                   <span className="text-sm">{`${teacher.firstName} ${teacher.lastName}`}</span>
                                                </div>
                                             ))}
                                          </div>
                                       ) : (
                                          <span className="text-white/50">Not assigned</span>
                                       )}
                                    </td>
                                    <td className={`p-6 align-middle ${isLastRow ? 'rounded-br-3xl' : ''}`}>
                                       <div className="flex items-center justify-center space-x-1">
                                          <div className="relative group">
                                             <button
                                                onClick={() => openEditModal(subject)}
                                                className="backdrop-blur-xl bg-blue-500/20 hover:bg-blue-500/30 border border-blue-400/30 text-blue-300 w-10 h-10 rounded-lg font-medium transition-all duration-300 flex items-center justify-center cursor-pointer"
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
                                                onClick={() => openTeacherModal(subject)}
                                                className="backdrop-blur-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/30 text-emerald-300 w-10 h-10 rounded-lg font-medium transition-all duration-300 flex items-center justify-center cursor-pointer"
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
                                                className="backdrop-blur-xl bg-red-500/20 hover:bg-red-500/30 border border-red-400/30 text-red-300 w-10 h-10 rounded-lg font-medium transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center cursor-pointer"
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
                              );
                           })}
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

         {/* Subject Modal */}
         <SubjectModal
            showModal={showSubjectModal}
            editMode={editMode}
            name={name}
            setName={setName}
            code={code}
            setCode={setCode}
            courseId={courseId}
            setCourseId={setCourseId}
            semester={semester}
            setSemester={setSemester}
            courses={courses || []}
            loadingCreate={loadingCreate}
            loadingUpdate={loadingUpdate}
            onSubmit={handleSubjectSubmit}
            onClose={closeModals}
         />

         {/* Teacher Management Modal */}
         <TeacherManagementModal
            showModal={showTeacherModal}
            subject={selectedSubject}
            teachers={teachers}
            loadingAssign={loadingAssign}
            loadingRemove={loadingRemove}
            onAssignTeacher={handleAssignTeacher}
            onRemoveTeacher={handleRemoveTeacher}
            onClose={closeModals}
         />

         {/* Delete Confirmation Modal */}
         <DeleteConfirmationModal
            showModal={showDeleteModal}
            title="Delete Subject"
            message="Are you sure you want to delete this subject?"
            itemName={selectedSubject ? `${selectedSubject.name} (${selectedSubject.code})` : ""}
            warningText="This action cannot be undone."
            confirmText="Delete"
            cancelText="Cancel"
            loading={loadingDelete}
            onConfirm={confirmDelete}
            onCancel={closeModals}
         />
      </div>
   );
};

export default AdminSubjectManagement;
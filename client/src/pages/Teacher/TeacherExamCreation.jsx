import React, { useEffect, useState, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import {
   createExam,
   listMyExams,
   deleteExam,
   publishExam,
   updateExam,
   clearAuthErrors
} from '../../redux/actions/examActions';
import { listSubjects } from '../../redux/actions/subjectActions';
import { listQuestionSets } from '../../redux/actions/questionActions';
import { listStudentProfiles } from '../../redux/actions/userActions';
import { PlusCircle, Calendar, Clock, BookOpen, FileText, Trash2, Edit3, ArrowLeft, Search, CheckCircle, XCircle, Layers, Share, Filter, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import {
   EXAM_CREATE_RESET,
   EXAM_UPDATE_RESET,
   EXAM_PUBLISH_RESET,
   EXAM_DELETE_RESET
} from '../../redux/constants/examConstants';
import CreateExamModal from './CreateExamModal';
import DeleteConfirmationModal from './DeleteConfirmationModal';
import PublishExamConfirmationModal from './PublishExamConfirmationModal';
import Toast from '../../components/Toast';

const TeacherExamCreation = () => {
   const [showModal, setShowModal] = useState(false);
   const [editMode, setEditMode] = useState(false);
   const [examId, setExamId] = useState(null);
   const [searchTerm, setSearchTerm] = useState('');
   const [showDeleteModal, setShowDeleteModal] = useState(false);
   const [examToDelete, setExamToDelete] = useState(null);
   const [showPublishModal, setShowPublishModal] = useState(false);
   const [examToPublish, setExamToPublish] = useState(null);
   const [publishLoading, setPublishLoading] = useState(false);
   const [title, setTitle] = useState('');
   const [description, setDescription] = useState('');
   const [selectedSubjectId, setSelectedSubjectId] = useState('');
   const [selectedQuestionSetId, setSelectedQuestionSetId] = useState('');
   const [durationMinutes, setDurationMinutes] = useState('');
   const [scheduledDate, setScheduledDate] = useState('');
   const [assignedStudentIds, setAssignedStudentIds] = useState([]);
   const [toast, setToast] = useState(null);
   const [filterCourse, setFilterCourse] = useState('all');
   const [isDropdownOpen, setIsDropdownOpen] = useState(false);
   const [availableCourses, setAvailableCourses] = useState([]);
   const [sortOrder, setSortOrder] = useState('date');

   const dispatch = useDispatch();
   const navigate = useNavigate();

   const { userInfo, loading: userLoading } = useSelector(state => state.userLogin);
   const { subjects = [] } = useSelector(state => state.subjectList);
   const { questionSets = [] } = useSelector(state => state.questionSetList);
   const { students: allStudents = [] } = useSelector(state => state.studentProfileList);
   const { loading: loadingCreate, error: errorCreate, success: successCreate } = useSelector(state => state.examCreate);
   const { loading: loadingUpdate, error: errorUpdate, success: successUpdate } = useSelector(state => state.examUpdate);
   const { loading: loadingExams, error: errorExams, exams = [] } = useSelector(state => state.examListMy);
   const { loading: loadingDelete, error: errorDelete, success: successDelete } = useSelector(state => state.examDelete);
   const { loading: loadingPublish, error: errorPublish, success: successPublish } = useSelector(state => state.examPublish);

   const teacherAssignedSubjects = useMemo(() =>
      userInfo?.profile?._id ? subjects.filter(subject =>
         subject.assignedTeachers?.some(teacher => teacher._id === userInfo.profile._id)
      ) : [], [subjects, userInfo]);

   const teacherOwnedQuestionSets = useMemo(() =>
      userInfo?.profile?._id ? questionSets.filter(qSet => qSet.teacher === userInfo.profile._id) : [],
      [questionSets, userInfo]);

   const filteredQuestionSets = useMemo(() =>
      selectedSubjectId ? teacherOwnedQuestionSets.filter(qSet => {
         const subjectId = typeof qSet.subject === 'object' ? qSet.subject._id : qSet.subject;
         return subjectId === selectedSubjectId;
      }) : teacherOwnedQuestionSets, [teacherOwnedQuestionSets, selectedSubjectId]);

   const eligibleStudents = useMemo(() =>
      selectedSubjectId && allStudents.length ? allStudents.filter(student =>
         student.enrolledSubjects?.some(subject => {
            const subjectId = typeof subject === 'object' ? subject._id : subject;
            return subjectId === selectedSubjectId;
         })
      ) : [], [allStudents, selectedSubjectId]);

   const filteredAndSortedExams = useMemo(() => {
      const filtered = exams.filter(exam => {
         const matchesSearch = exam.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            exam.subject.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            exam.subject.code.toLowerCase().includes(searchTerm.toLowerCase());
         const matchesCourse = filterCourse === 'all' || (exam.subject.course?._id === filterCourse);
         return matchesSearch && matchesCourse;
      });
      return [...filtered].sort((a, b) => {
         switch (sortOrder) {
            case 'asc': return a.title.toLowerCase().localeCompare(b.title.toLowerCase());
            case 'desc': return b.title.toLowerCase().localeCompare(a.title.toLowerCase());
            default: return new Date(b.createdAt) - new Date(a.createdAt);
         }
      });
   }, [exams, searchTerm, filterCourse, sortOrder]);

   useEffect(() => {
      dispatch(clearAuthErrors());
   }, [dispatch]);

   useEffect(() => {
      const uniqueCourses = [];
      const seenCourseIds = new Set();
      exams.forEach(exam => {
         if (exam.subject?.course && !seenCourseIds.has(exam.subject.course._id)) {
            uniqueCourses.push(exam.subject.course);
            seenCourseIds.add(exam.subject.course._id);
         }
      });
      setAvailableCourses(uniqueCourses);
   }, [exams]);

   useEffect(() => {
      const handleClickOutside = (event) => {
         if (isDropdownOpen && !event.target.closest('.relative')) {
            setIsDropdownOpen(false);
         }
      };
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
   }, [isDropdownOpen]);

   useEffect(() => {
      if (userLoading) return;
      if (!userInfo) return navigate('/login?message=please_login');
      if (userInfo.role !== 'teacher') return navigate('/login?message=unauthorized_role');
      if (userInfo.isVerified === false) return navigate('/login?message=pending_verification');

      dispatch(listSubjects());
      dispatch(listQuestionSets());
      dispatch(listStudentProfiles());
      dispatch(listMyExams());
   }, [dispatch, navigate, userLoading, userInfo]);

   useEffect(() => {
      if (teacherAssignedSubjects.length > 0 && !selectedSubjectId) {
         setSelectedSubjectId(teacherAssignedSubjects[0]._id);
      }
      if (selectedSubjectId && filteredQuestionSets.length > 0 &&
         !filteredQuestionSets.find(qSet => qSet._id === selectedQuestionSetId)) {
         setSelectedQuestionSetId(filteredQuestionSets[0]._id);
      } else if (selectedSubjectId && filteredQuestionSets.length === 0) {
         setSelectedQuestionSetId('');
      }
   }, [teacherAssignedSubjects, filteredQuestionSets, selectedSubjectId, selectedQuestionSetId]);

   useEffect(() => {
      if (!editMode) {
         setAssignedStudentIds(eligibleStudents.map(student => student._id));
      }
   }, [eligibleStudents, editMode]);

   useEffect(() => {
      // Clear any lingering success/error states when component mounts
      dispatch({ type: EXAM_CREATE_RESET });
      dispatch({ type: EXAM_UPDATE_RESET });
      dispatch({ type: EXAM_PUBLISH_RESET });
      dispatch({ type: EXAM_DELETE_RESET });
   }, [dispatch]);

   useEffect(() => {
      if (successCreate || successUpdate) {
         const messages = {
            successCreate: { type: 'success', title: 'Success!', message: 'Exam created successfully!' },
            successUpdate: { type: 'success', title: 'Success!', message: 'Exam updated successfully!' }
         };

         const successMessage = Object.entries(messages).find(([key]) =>
            [successCreate, successUpdate][Object.keys(messages).indexOf(key)]
         )?.[1];

         if (successMessage) setToast(successMessage);

         setShowModal(false);
         resetForm();
         dispatch(listMyExams());
         dispatch({ type: EXAM_CREATE_RESET });
         dispatch({ type: EXAM_UPDATE_RESET });
      }
      if (errorCreate || errorUpdate || errorDelete || errorPublish) {
         setToast({
            type: 'error',
            title: 'Error',
            message: `${errorCreate || errorUpdate || errorDelete || errorPublish}`
         });
      }
   }, [dispatch, successCreate, errorCreate, successUpdate, errorUpdate, errorDelete, errorPublish, teacherAssignedSubjects, teacherOwnedQuestionSets]);

   useEffect(() => {
      if (toast) {
         const timer = setTimeout(() => setToast(null), 2000);
         return () => clearTimeout(timer);
      }
   }, [toast]);

   const resetForm = () => {
      setTitle('');
      setDescription('');
      setDurationMinutes('');
      setScheduledDate('');
      setAssignedStudentIds([]);
      setSelectedSubjectId(teacherAssignedSubjects.length > 0 ? teacherAssignedSubjects[0]._id : '');
      const firstSubjectQuestionSets = teacherAssignedSubjects.length > 0 ?
         teacherOwnedQuestionSets.filter(qSet => {
            const subjectId = typeof qSet.subject === 'object' ? qSet.subject._id : qSet.subject;
            return subjectId === teacherAssignedSubjects[0]._id;
         }) : [];
      setSelectedQuestionSetId(firstSubjectQuestionSets.length > 0 ? firstSubjectQuestionSets[0]._id : '');
   };

   const openCreateModal = () => {
      setEditMode(false);
      setExamId(null);
      resetForm();
      setToast(null);
      setShowModal(true);
   };

   const submitHandler = (e) => {
      e.preventDefault();
      if (!selectedSubjectId || !selectedQuestionSetId || !title || !durationMinutes || !scheduledDate) {
         return setToast({ type: 'error', title: 'Validation Error', message: 'Please fill all required fields.' });
      }
      if (editMode && !examId) {
         return setToast({ type: 'error', title: 'Error', message: 'No exam ID found for editing.' });
      }

      const examData = {
         title, description, subjectId: selectedSubjectId, questionSetId: selectedQuestionSetId,
         durationMinutes: Number(durationMinutes), scheduledDate, assignedStudentIds: assignedStudentIds.filter(Boolean),
      };

      editMode ? dispatch(updateExam(examId, examData)) : dispatch(createExam(examData));
   };

   const openDeleteModal = (exam) => {
      if (exam.status === 'active' || exam.status === 'completed') {
         return setToast({ type: 'error', title: 'Cannot Delete', message: 'Cannot delete an active or completed exam.' });
      }
      setExamToDelete(exam);
      setShowDeleteModal(true);
   };

   const handleDeleteConfirm = () => {
      if (examToDelete) {
         dispatch(deleteExam(examToDelete._id)).then(() => {
            setToast({
               type: 'success',
               title: 'Success!',
               message: 'Exam deleted successfully!'
            });
            setShowDeleteModal(false);
            setExamToDelete(null);
            dispatch({ type: EXAM_DELETE_RESET });
            dispatch(listMyExams());
         });
      }
   };
   const handleDeleteCancel = () => { setShowDeleteModal(false); setExamToDelete(null); };

   const handlePublish = (examId) => {
      const exam = exams.find(exam => exam._id === examId);
      if (exam?.status === 'draft') {
         setExamToPublish(exam);
         setShowPublishModal(true);
      }
   };

   const handlePublishConfirm = async () => {
      if (!examToPublish) return;
      setPublishLoading(true);
      try {
         await dispatch(publishExam(examToPublish._id));
         setShowPublishModal(false);
         setExamToPublish(null);
         setToast({
            type: 'success',
            title: 'Published!',
            message: `Exam "${examToPublish.title}" has been published successfully!`
         });
         // Reset the publish state to prevent the toast from showing again
         dispatch({ type: EXAM_PUBLISH_RESET });
         dispatch(listMyExams());
      } catch (error) {
         setToast({
            type: 'error',
            title: 'Publish Failed',
            message: 'Failed to publish exam. Please try again.'
         });
      } finally {
         setPublishLoading(false);
      }
   };

   const handlePublishCancel = () => { setShowPublishModal(false); setExamToPublish(null); };

   const handleEdit = (exam) => {
      if (exam.status === 'completed') {
         return setToast({ type: 'error', title: 'Cannot Edit', message: 'Completed exams cannot be edited.' });
      }

      setEditMode(true);
      setExamId(exam._id);
      setTitle(exam.title);
      setDescription(exam.description || '');
      setDurationMinutes(exam.durationMinutes);

      const localDate = new Date(exam.scheduledDate);
      const formattedDate = new Date(localDate.getTime() - (localDate.getTimezoneOffset() * 60000))
         .toISOString().slice(0, 16);
      setScheduledDate(formattedDate);
      setSelectedSubjectId(exam.subject._id);
      setSelectedQuestionSetId(exam.questionSet._id);
      setAssignedStudentIds(exam.assignedStudents.map(student => typeof student === 'object' ? student._id : student));
      setToast(null);
      setShowModal(true);
   };

   const handleModalCancel = () => {
      setShowModal(false);
      dispatch({ type: EXAM_CREATE_RESET });
      dispatch({ type: EXAM_UPDATE_RESET });
   };

   const handleSortToggle = () => {
      setSortOrder(sortOrder === 'date' ? 'asc' : sortOrder === 'asc' ? 'desc' : 'date');
   };

   const getSortIcon = () => ({ asc: ArrowUp, desc: ArrowDown, date: ArrowUpDown }[sortOrder] || ArrowUpDown);

   const formatDateTime = (dateString) => {
      const date = new Date(dateString);
      return {
         date: date.toLocaleDateString(),
         time: date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
   };

   const getCourseDisplayName = (courseId) => {
      if (courseId === 'all') return 'All Courses';
      return availableCourses.find(course => course._id === courseId)?.code || 'All Courses';
   };

   const handleCourseFilter = (courseId) => {
      setFilterCourse(courseId);
      setIsDropdownOpen(false);
   };

   if (userLoading) {
      return (
         <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
            <div className="backdrop-blur-2xl bg-white/10 border border-white/20 rounded-2xl p-8">
               <div className="flex items-center space-x-3">
                  <div className="animate-spin w-8 h-8 border-2 border-purple-400 border-t-transparent rounded-full"></div>
                  <div className="text-white text-lg">Loading...</div>
               </div>
            </div>
         </div>
      );
   }

   return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 py-30 sm:py-36 px-4 sm:px-6 font-inter">
         <div className="max-w-7xl mx-auto">
            {/* Header Section */}
            <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-3xl p-4 sm:p-8 mb-6 sm:mb-8">
               <div className="flex flex-col md:flex-row items-start md:items-center justify-between">
                  <div className="flex items-center space-x-4">
                     <Link to="/teacher/dashboard" className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-3 hover:bg-white/15 transition-all duration-300">
                        <ArrowLeft className="w-6 h-6 text-white" />
                     </Link>
                     <div>
                        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-2">Exam Management</h1>
                        <p className="text-white/70 text-sm sm:text-base">Create and manage your examinations</p>
                     </div>
                  </div>
                  <div className="mt-6 md:mt-0 w-full md:w-auto">
                     <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl px-4 sm:px-6 py-3 text-center">
                        <p className="text-white/80 text-sm">Total Exams</p>
                        <p className="text-white font-semibold text-xl">{exams?.length || 0}</p>
                     </div>
                  </div>
               </div>
            </div>

            {/* Loading States for actions */}
            {(loadingDelete || loadingPublish || errorDelete || errorPublish || errorExams) && (
               <div className="backdrop-blur-2xl bg-white/10 border border-white/20 rounded-2xl p-4 sm:p-6 mb-6 sm:mb-8">
                  {loadingDelete && (
                     <div className="flex items-center space-x-3 text-white">
                        <div className="animate-spin w-6 h-6 border-2 border-purple-400 border-t-transparent rounded-full"></div>
                        <span>Processing delete request...</span>
                     </div>
                  )}
                  {loadingPublish && (
                     <div className="flex items-center space-x-3 text-white">
                        <div className="animate-spin w-6 h-6 border-2 border-green-400 border-t-transparent rounded-full"></div>
                        <span>Publishing exam...</span>
                     </div>
                  )}
                  {errorDelete && (
                     <div className="flex items-center space-x-3">
                        <XCircle className="w-6 h-6 text-red-400" />
                        <p className="text-red-300">{errorDelete}</p>
                     </div>
                  )}
                  {errorPublish && (
                     <div className="flex items-center space-x-3">
                        <XCircle className="w-6 h-6 text-red-400" />
                        <p className="text-red-300">{errorPublish}</p>
                     </div>
                  )}
                  {errorExams && (
                     <div className="flex items-center space-x-3">
                        <XCircle className="w-6 h-6 text-red-400" />
                        <p className="text-red-300">{errorExams}</p>
                     </div>
                  )}
               </div>
            )}

            {/* Search and Filter Controls */}
            <div className=" bg-white/5 border border-white/10 rounded-3xl p-4 sm:p-6 mb-6 sm:mb-8 relative z-40">
               <div className="flex flex-col sm:flex-row gap-4">
                  <div className="flex-1 relative">
                     <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-white/50 z-10" />
                     <input
                        type="text"
                        placeholder="Search by exam title, subject..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-12 pr-4 py-3 backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl text-white placeholder-white/50 focus:outline-none focus:border-purple-400/50 focus:bg-white/15 transition-all"
                     />
                  </div>

                  {/* Course Filter Dropdown */}
                  <div className="relative min-w-[180px] z-50">
                     <Filter className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-white/50 pointer-events-none z-10" />
                     <button
                        type="button"
                        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                        className="w-full pl-12 pr-10 py-3 text-left backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl text-white focus:outline-none focus:border-purple-400/50 focus:bg-white/15 transition-all appearance-none cursor-pointer"
                     >
                        {getCourseDisplayName(filterCourse)}
                     </button>
                     <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
                        <svg className={`w-5 h-5 text-white/60 transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : 'rotate-0'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                     </div>
                     {/* Dropdown Menu */}
                     {isDropdownOpen && (
                        <div className="absolute top-full mt-2 w-full z-[9999]">
                           <div className="bg-white/20 backdrop-blur-xl border border-white/30 rounded-2xl p-2 shadow-2xl max-h-60 overflow-y-auto">
                              <div onClick={() => handleCourseFilter('all')} className="p-3 text-white rounded-xl cursor-pointer hover:bg-white/20 transition-all duration-200 flex items-center justify-between">
                                 <span>All Courses</span>
                                 {filterCourse === 'all' && <CheckCircle className="w-4 h-4 text-green-400" />}
                              </div>
                              {availableCourses.map(course => (
                                 <div key={course._id} onClick={() => handleCourseFilter(course._id)} className="p-3 text-white rounded-xl cursor-pointer hover:bg-white/20 transition-all duration-200 flex items-center justify-between">
                                    <span>{course.code}</span>
                                    {filterCourse === course._id && <CheckCircle className="w-4 h-4 text-green-400" />}
                                 </div>
                              ))}
                           </div>
                        </div>
                     )}
                  </div>

                  {/* Sort Button */}
                  <button
                     onClick={handleSortToggle}
                     className="cursor-pointer flex-shrink-0 flex items-center justify-center space-x-2 backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl px-4 py-3 text-white hover:bg-white/15 transition-all duration-300 sm:w-40"
                     title={`Sort ${sortOrder === 'date' ? 'Date' : sortOrder === 'asc' ? 'A-Z' : 'Z-A'}`}
                  >
                     {React.createElement(getSortIcon(), {
                        className: "w-5 h-5"
                     })}
                     <span>
                        Sort {sortOrder === 'date' ? 'Date' : sortOrder === 'asc' ? 'A-Z' : 'Z-A'}
                     </span>
                  </button>
               </div>
            </div>

            {/* Exams Table/Cards */}
            {loadingExams ? (
               <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-3xl p-8">
                  <div className="flex items-center justify-center space-x-3">
                     <div className="animate-spin w-8 h-8 border-2 border-purple-400 border-t-transparent rounded-full"></div>
                     <p className="text-white text-lg">Loading exams...</p>
                  </div>
               </div>
            ) : errorExams ? (
               <div className="backdrop-blur-2xl bg-red-500/10 border border-red-400/30 rounded-3xl p-8">
                  <div className="flex items-center space-x-3">
                     <XCircle className="w-6 h-6 text-red-400" />
                     <p className="text-red-300">{errorExams}</p>
                  </div>
               </div>
            ) : (
               <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-3xl overflow-hidden">
                  <div className="p-4 sm:p-6 border-b border-white/10">
                     <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between space-y-4 sm:space-y-0">
                        <div className="flex items-center space-x-3">
                           <div className="backdrop-blur-xl bg-gradient-to-r from-blue-500/20 to-purple-500/20 border border-blue-400/30 rounded-2xl p-3">
                              <Layers className="w-6 h-6 text-blue-300" />
                           </div>
                           <h2 className="text-xl sm:text-2xl font-bold text-white">Your Exams</h2>
                        </div>
                        <button onClick={openCreateModal} className="w-full sm:w-auto backdrop-blur-xl bg-gradient-to-r from-purple-500/20 to-blue-500/20 hover:from-purple-500/30 hover:to-blue-500/30 border border-purple-400/30 text-purple-300 px-6 py-3 rounded-2xl font-medium transition-all duration-300 flex items-center justify-center space-x-2 cursor-pointer">
                           <PlusCircle className="w-5 h-5" />
                           <span>Create New Exam</span>
                        </button>
                     </div>
                  </div>

                  {filteredAndSortedExams.length === 0 ? (
                     <div className="p-8 sm:p-12 text-center">
                        <FileText className="w-16 h-16 text-white/30 mx-auto mb-4" />
                        <p className="text-white/70 text-lg mb-2">No exams found</p>
                        <p className="text-white/50 text-sm sm:text-base">{searchTerm ? 'Try adjusting your search terms' : 'Create your first exam to get started'}</p>
                     </div>
                  ) : (
                     <>
                        {/* Desktop Table View - Hidden on mobile */}
                        <div className="hidden lg:block w-full">
                           <table className="w-full">
                              <thead className="bg-white/10 border-b border-white/20">
                                 <tr>
                                    <th className="text-center p-6 text-white font-semibold align-middle">Title</th>
                                    <th className="text-center p-6 text-white font-semibold align-middle">Subject</th>
                                    <th className="text-center p-6 text-white font-semibold align-middle">Course & Semester</th>
                                    <th className="text-center p-6 text-white font-semibold align-middle">Scheduled Date & Time</th>
                                    <th className="text-center p-6 text-white font-semibold align-middle">Status</th>
                                    <th className="text-center p-6 text-white font-semibold align-middle">Actions</th>
                                 </tr>
                              </thead>
                              <tbody>
                                 {filteredAndSortedExams.map((exam, index) => {
                                    const { date, time } = formatDateTime(exam.scheduledDate);
                                    const statusMap = {
                                       completed: { text: 'Completed', color: 'bg-red-500/20 text-red-300 border-red-400/30' },
                                       active: { text: 'Active', color: 'bg-blue-500/20 text-blue-300 border-blue-400/30' },
                                       published: { text: 'Published', color: 'bg-green-500/20 text-green-300 border-green-400/30' },
                                       draft: { text: 'Draft', color: 'bg-yellow-500/20 text-yellow-300 border-yellow-400/30' }
                                    };
                                    const status = statusMap[exam.status] || statusMap.draft;

                                    return (
                                       <tr key={exam._id} className={`border-b border-white/10 hover:bg-white/5 transition-colors align-middle ${index % 2 === 0 ? 'bg-white/2' : ''}`}>
                                          <td className="p-6 align-middle text-center">
                                             <span className="text-white font-medium">{exam.title}</span>
                                          </td>
                                          <td className="p-4 align-middle text-center">
                                             {exam.subject ? (
                                                <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full border bg-blue-500/20 text-blue-300 border-blue-400/30">
                                                   <BookOpen className="w-4 h-4" />
                                                   <span>{exam.subject.name} ({exam.subject.code})</span>
                                                </div>
                                             ) : (
                                                <span className="text-white/50">N/A</span>
                                             )}
                                          </td>
                                          <td className="p-4 align-middle text-center min-w-48">
                                             {exam.subject?.course ? (
                                                <div className="inline-flex flex-col items-center space-y-1 px-3 py-2 rounded-full border bg-indigo-500/20 text-indigo-300 border-indigo-400/30 min-w-32">
                                                   <div className="flex items-center space-x-1">
                                                      <span className="text-sm font-medium">{exam.subject.course.code}</span>
                                                   </div>
                                                   <div className="text-xs opacity-80">Sem {exam.subject.semester}</div>
                                                </div>
                                             ) : (
                                                <span className="text-white/50">N/A</span>
                                             )}
                                          </td>
                                          <td className="p-6 align-middle text-center max-w-32">
                                             <div className="inline-flex flex-col items-center space-y-1 px-3 py-2 rounded-full border bg-purple-500/20 text-purple-300 border-purple-400/30">
                                                <div className="flex items-center space-x-1">
                                                   <Calendar className="w-4 h-4" />
                                                   <span className="text-sm">{date}</span>
                                                </div>
                                                <div className="flex items-center space-x-1">
                                                   <Clock className="w-3 h-3" />
                                                   <span className="text-xs">{time}</span>
                                                </div>
                                             </div>
                                          </td>
                                          <td className="p-6 align-middle text-center">
                                             <span className={`inline-flex px-3 py-1 rounded-full text-xs font-medium border ${status.color}`}>
                                                {status.text}
                                             </span>
                                          </td>
                                          <td className="p-6 align-middle">
                                             <div className="flex items-center justify-center space-x-1">
                                                {/* Action Buttons */}
                                                {[
                                                   {
                                                      icon: Share,
                                                      onClick: () => handlePublish(exam._id),
                                                      disabled: exam.status !== 'draft' || loadingPublish,
                                                      color: exam.status === 'draft' ? 'green' : 'gray',
                                                      tooltip: exam.status !== 'draft' ? 'Cannot Publish' : 'Publish Exam'
                                                   },
                                                   {
                                                      icon: Edit3,
                                                      onClick: () => handleEdit(exam),
                                                      disabled: exam.status === 'completed' || loadingUpdate,
                                                      color: exam.status === 'completed' ? 'gray' : 'blue',
                                                      tooltip: exam.status === 'completed' ? 'Cannot Edit' : 'Edit Exam'
                                                   },
                                                   {
                                                      icon: Trash2,
                                                      onClick: () => openDeleteModal(exam),
                                                      disabled: ['active', 'completed'].includes(exam.status) || loadingDelete,
                                                      color: ['active', 'completed'].includes(exam.status) ? 'gray' : 'red',
                                                      tooltip: ['active', 'completed'].includes(exam.status) ? 'Cannot Delete' : 'Delete Exam'
                                                   }
                                                ].map(({ icon: Icon, onClick, disabled, color, tooltip }, btnIndex) => (
                                                   <div key={btnIndex} className="relative group">
                                                      <button
                                                         onClick={onClick}
                                                         disabled={disabled}
                                                         className={`backdrop-blur-xl border w-10 h-10 rounded-lg font-medium transition-all duration-300 flex items-center justify-center ${disabled
                                                            ? 'bg-gray-500/20 border-gray-400/30 text-gray-400 cursor-not-allowed opacity-50'
                                                            : `bg-${color}-500/20 hover:bg-${color}-500/30 border-${color}-400/30 text-${color}-300 hover:scale-105 cursor-pointer`
                                                            }`}
                                                      >
                                                         <Icon className="w-4 h-4" />
                                                      </button>
                                                      <div className="absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 px-3 py-2 backdrop-blur-xl bg-white/20 border border-white/20 text-white text-sm rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50">
                                                         {tooltip}
                                                         <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-white/20"></div>
                                                      </div>
                                                   </div>
                                                ))}
                                             </div>
                                          </td>
                                       </tr>
                                    );
                                 })}
                              </tbody>
                           </table>
                        </div>

                        {/* Mobile Card View */}
                        <div className="lg:hidden space-y-4 p-4">
                           {filteredAndSortedExams.map((exam) => {
                              const { date, time } = formatDateTime(exam.scheduledDate);
                              const statusMap = {
                                 completed: { text: 'Completed', color: 'bg-red-500/20 text-red-300 border-red-400/30' },
                                 active: { text: 'Active', color: 'bg-blue-500/20 text-blue-300 border-blue-400/30' },
                                 published: { text: 'Published', color: 'bg-green-500/20 text-green-300 border-green-400/30' },
                                 draft: { text: 'Draft', color: 'bg-yellow-500/20 text-yellow-300 border-yellow-400/30' }
                              };
                              const status = statusMap[exam.status] || statusMap.draft;

                              return (
                                 <div
                                    key={exam._id}
                                    className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-4 hover:bg-white/15 transition-all duration-300"
                                 >
                                    {/* Card Header */}
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 space-y-2 sm:space-y-0">
                                       <h3 className="text-white font-semibold text-lg truncate pr-2">
                                          {exam.title}
                                       </h3>
                                       <div className="flex items-center space-x-2">
                                          <span className={`inline-flex px-3 py-1 rounded-full text-xs font-medium border ${status.color}`}>
                                             {status.text}
                                          </span>
                                       </div>
                                    </div>

                                    {/* Card Content */}
                                    <div className="space-y-3 mb-4">
                                       {/* Subject */}
                                       <div className="flex items-center justify-between gap-2">
                                          <span className="text-white/70 text-sm font-medium">Subject:</span>
                                          {exam.subject ? (
                                             <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full border bg-blue-500/20 text-blue-300 border-blue-400/30 text-sm">
                                                <BookOpen className="w-3 h-3" />
                                                <span>{exam.subject.name} ({exam.subject.code})</span>
                                             </div>
                                          ) : (
                                             <span className="text-white/50 text-sm">N/A</span>
                                          )}
                                       </div>

                                       {/* Course & Semester */}
                                       <div className="flex items-center justify-between">
                                          <span className="text-white/70 text-sm font-medium">Course:</span>
                                          {exam.subject?.course ? (
                                             <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full border bg-indigo-500/20 text-indigo-300 border-indigo-400/30 text-sm">
                                                <span>{exam.subject.course.code} - Sem {exam.subject.semester}</span>
                                             </div>
                                          ) : (
                                             <span className="text-white/50 text-sm">N/A</span>
                                          )}
                                       </div>

                                       {/* Scheduled Date & Time */}
                                       <div className="flex items-center justify-between">
                                          <span className="text-white/70 text-sm font-medium">Scheduled:</span>
                                          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full border bg-purple-500/20 text-purple-300 border-purple-400/30 text-sm">
                                             <Calendar className="w-3 h-3" />
                                             <span>{date} at {time}</span>
                                          </div>
                                       </div>
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="flex flex-col sm:flex-row gap-2">
                                       <button
                                          onClick={() => handlePublish(exam._id)}
                                          disabled={exam.status !== 'draft' || loadingPublish}
                                          className="flex-1 backdrop-blur-xl bg-green-500/20 hover:bg-green-500/30 border border-green-400/30 text-green-300 px-4 py-2 rounded-xl font-medium transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                                          title={exam.status !== 'draft' ? 'Cannot Publish' : 'Publish Exam'}
                                       >
                                          <Share className="w-4 h-4" />
                                          <span>Publish</span>
                                       </button>

                                       <button
                                          onClick={() => handleEdit(exam)}
                                          disabled={exam.status === 'completed' || loadingUpdate}
                                          className="flex-1 backdrop-blur-xl bg-blue-500/20 hover:bg-blue-500/30 border border-blue-400/30 text-blue-300 px-4 py-2 rounded-xl font-medium transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                                          title={exam.status === 'completed' ? 'Cannot Edit' : 'Edit Exam'}
                                       >
                                          <Edit3 className="w-4 h-4" />
                                          <span>Edit</span>
                                       </button>

                                       <button
                                          onClick={() => openDeleteModal(exam)}
                                          disabled={['active', 'completed'].includes(exam.status) || loadingDelete}
                                          className="flex-1 backdrop-blur-xl bg-red-500/20 hover:bg-red-500/30 border border-red-400/30 text-red-300 px-4 py-2 rounded-xl font-medium transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                                          title={['active', 'completed'].includes(exam.status) ? 'Cannot Delete' : 'Delete Exam'}
                                       >
                                          <Trash2 className="w-4 h-4" />
                                          <span>Delete</span>
                                       </button>
                                    </div>

                                    {/* Warning for restricted actions */}
                                    {(exam.status === 'completed' || exam.status === 'active') && (
                                       <div className="mt-2 text-amber-300 text-xs text-center bg-amber-500/10 border border-amber-400/30 rounded-lg py-1">
                                          {exam.status === 'completed' ? 'Completed exam - Limited actions' : 'Active exam - Cannot delete'}
                                       </div>
                                    )}
                                 </div>
                              );
                           })}
                        </div>
                     </>
                  )}
               </div>
            )}

            {/* Modals */}
            <CreateExamModal
               showModal={showModal}
               editMode={editMode}
               title={title}
               setTitle={setTitle}
               description={description}
               setDescription={setDescription}
               selectedSubjectId={selectedSubjectId}
               setSelectedSubjectId={setSelectedSubjectId}
               selectedQuestionSetId={selectedQuestionSetId}
               setSelectedQuestionSetId={setSelectedQuestionSetId}
               durationMinutes={durationMinutes}
               setDurationMinutes={setDurationMinutes}
               scheduledDate={scheduledDate}
               setScheduledDate={setScheduledDate}
               assignedStudentIds={assignedStudentIds}
               setAssignedStudentIds={setAssignedStudentIds}
               onSubmit={submitHandler}
               onCancel={handleModalCancel}
               teacherAssignedSubjects={teacherAssignedSubjects}
               filteredQuestionSets={filteredQuestionSets}
               eligibleStudents={eligibleStudents}
               loading={loadingCreate || loadingUpdate}
               error={errorCreate || errorUpdate}
               examStatus={editMode && examId ? exams.find(e => e._id === examId)?.status : 'draft'}
            />

            <DeleteConfirmationModal
               showModal={showDeleteModal}
               title="Delete Exam"
               message="Are you sure you want to delete this exam?"
               itemName={examToDelete ? examToDelete.title : ""}
               warningText="This action cannot be undone and will remove all associated data."
               confirmText="Delete"
               loading={loadingDelete}
               onConfirm={handleDeleteConfirm}
               onCancel={handleDeleteCancel}
            />

            <PublishExamConfirmationModal
               showModal={showPublishModal}
               title="Publish Exam"
               message="Are you sure you want to publish this exam?"
               examTitle={examToPublish?.title || ''}
               examDetails={{
                  subject: examToPublish?.subject?.name || examToPublish?.subject,
                  scheduledDate: examToPublish?.scheduledDate,
                  durationMinutes: examToPublish?.durationMinutes,
                  assignedStudents: examToPublish?.assignedStudents || []
               }}
               warningText="Once published, students will be able to see and take this exam. You won't be able to edit it anymore."
               confirmText="Publish"
               cancelText="Cancel"
               loading={publishLoading}
               onConfirm={handlePublishConfirm}
               onCancel={handlePublishCancel}
            />

            {/* Toast Notification */}
            {toast && (
               <Toast
                  type={toast.type}
                  title={toast.title}
                  message={toast.message}
                  onClose={() => setToast(null)}
               />
            )}
         </div>
      </div>
   );
};

export default TeacherExamCreation
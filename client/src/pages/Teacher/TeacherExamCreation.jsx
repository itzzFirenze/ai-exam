import React, { useEffect, useState, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { createExam, listMyExams, deleteExam, publishExam, updateExam } from '../../redux/actions/examActions';
import { listSubjects } from '../../redux/actions/subjectActions';
import { listQuestionSets } from '../../redux/actions/questionActions';
import { listStudentProfiles } from '../../redux/actions/userActions';
import {
   PlusCircle,
   Calendar,
   Clock,
   BookOpen,
   FileText,
   Trash2,
   Edit3,
   ArrowLeft,
   Search,
   CheckCircle,
   XCircle,
   Layers,
   Share,
   Filter,
   ArrowUpDown,
   ArrowUp,
   ArrowDown,
} from 'lucide-react';

import { EXAM_CREATE_RESET, EXAM_UPDATE_RESET } from '../../redux/constants/examConstants';
import CreateExamModal from './CreateExamModal';
import DeleteConfirmationModal from './DeleteConfirmationModal';
import PublishExamConfirmationModal from './PublishExamConfirmationModal';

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
   const [message, setMessage] = useState(null);

   const [filterCourse, setFilterCourse] = useState('all');
   const [isDropdownOpen, setIsDropdownOpen] = useState(false);
   const [availableCourses, setAvailableCourses] = useState([]);
   const [sortOrder, setSortOrder] = useState('date');

   const dispatch = useDispatch();
   const navigate = useNavigate();

   const userLogin = useSelector((state) => state.userLogin);
   const { userInfo, loading: userLoading } = userLogin;

   const subjectList = useSelector((state) => state.subjectList);
   const { subjects = [] } = subjectList;

   const questionSetList = useSelector((state) => state.questionSetList);
   const { questionSets = [] } = questionSetList;

   const studentProfileList = useSelector((state) => state.studentProfileList);
   const { students: allStudents = [] } = studentProfileList;

   const examCreate = useSelector((state) => state.examCreate);
   const { loading: loadingCreate, error: errorCreate, success: successCreate } = examCreate;

   const examUpdate = useSelector((state) => state.examUpdate);
   const { loading: loadingUpdate, error: errorUpdate, success: successUpdate } = examUpdate;

   const examListMy = useSelector((state) => state.examListMy);
   const { loading: loadingExams, error: errorExams, exams = [] } = examListMy;

   const examDelete = useSelector((state) => state.examDelete);
   const { loading: loadingDelete, error: errorDelete, success: successDelete } = examDelete;

   const examPublish = useSelector((state) => state.examPublish);
   const { loading: loadingPublish, error: errorPublish, success: successPublish } = examPublish;

   useEffect(() => {
      const uniqueCourses = [];
      const seenCourseIds = new Set();

      exams.forEach(exam => {
         if (exam.subject && exam.subject.course && !seenCourseIds.has(exam.subject.course._id)) {
            uniqueCourses.push({
               _id: exam.subject.course._id,
               name: exam.subject.course.name,
               code: exam.subject.course.code
            });
            seenCourseIds.add(exam.subject.course._id);
         }
      });

      setAvailableCourses(uniqueCourses);
   }, [exams]);

   const getCourseDisplayName = (courseId) => {
      if (courseId === 'all') return 'All Courses';
      const selectedCourse = availableCourses.find(course => course._id === courseId);
      return selectedCourse ? `${selectedCourse.code}` : 'All Courses';
   };

   const handleCourseFilter = (courseId) => {
      setFilterCourse(courseId);
      setIsDropdownOpen(false);
   };

   const filteredAndSortedExams = useMemo(() => {
      const filtered = exams.filter(exam => {
         const matchesSearch = exam.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            exam.subject.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            exam.subject.code.toLowerCase().includes(searchTerm.toLowerCase());

         const matchesCourse = filterCourse === 'all' ||
            (exam.subject.course && exam.subject.course._id === filterCourse);

         return matchesSearch && matchesCourse;
      });

      const sorted = [...filtered].sort((a, b) => {
         switch (sortOrder) {
            case 'asc':
               return a.title.toLowerCase().localeCompare(b.title.toLowerCase());
            case 'desc':
               return b.title.toLowerCase().localeCompare(a.title.toLowerCase());
            case 'date':
            default:
               return new Date(b.scheduledDate) - new Date(a.scheduledDate);
         }
      });

      return sorted;
   }, [exams, searchTerm, filterCourse, sortOrder]);

   useEffect(() => {
      const handleClickOutside = (event) => {
         if (isDropdownOpen && !event.target.closest('.relative')) {
            setIsDropdownOpen(false);
         }
      };

      document.addEventListener('mousedown', handleClickOutside);
      return () => {
         document.removeEventListener('mousedown', handleClickOutside);
      };
   }, [isDropdownOpen]);

   useEffect(() => {
      if (userLoading) {
         return;
      }

      if (!userInfo) {
         navigate('/login?message=please_login');
         return;
      }

      if (userInfo.role !== 'teacher') {
         navigate('/login?message=unauthorized_role');
         return;
      }

      if (userInfo.isVerified === false) {
         navigate('/login?message=pending_verification');
         return;
      }

      dispatch(listSubjects());
      dispatch(listQuestionSets());
      dispatch(listStudentProfiles());
      dispatch(listMyExams());

   }, [dispatch, navigate, userLoading, userInfo]);

   const teacherAssignedSubjects = useMemo(() => {
      if (!userInfo?.profile?._id) return [];
      return subjects.filter(subject =>
         subject.assignedTeachers && subject.assignedTeachers.some(teacher =>
            teacher._id === userInfo.profile._id
         )
      );
   }, [subjects, userInfo]);

   const teacherOwnedQuestionSets = useMemo(() => {
      if (!userInfo?.profile?._id) return [];
      return questionSets.filter(qSet =>
         qSet.teacher === userInfo.profile._id
      );
   }, [questionSets, userInfo]);

   const filteredQuestionSets = useMemo(() => {
      if (!selectedSubjectId) return teacherOwnedQuestionSets;
      return teacherOwnedQuestionSets.filter(qSet => {
         if (typeof qSet.subject === 'object' && qSet.subject._id) {
            return qSet.subject._id === selectedSubjectId;
         }
         return qSet.subject === selectedSubjectId;
      });
   }, [teacherOwnedQuestionSets, selectedSubjectId]);

   const eligibleStudents = useMemo(() => {
      if (!selectedSubjectId || !allStudents.length) return [];

      return allStudents.filter(student => {
         return student.enrolledSubjects &&
            student.enrolledSubjects.some(subject => {
               if (typeof subject === 'object' && subject._id) {
                  return subject._id === selectedSubjectId;
               }
               return subject === selectedSubjectId;
            });
      });
   }, [allStudents, selectedSubjectId]);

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
         const eligibleIds = eligibleStudents.map(student => student._id);
         setAssignedStudentIds(eligibleIds);
      }
   }, [eligibleStudents, editMode]);

   useEffect(() => {
      if (successCreate || successUpdate || successDelete || successPublish) {
         let messageText = '';
         if (successCreate) messageText = 'Exam created successfully!';
         if (successUpdate) messageText = 'Exam updated successfully!';
         if (successDelete) messageText = 'Exam deleted successfully!';
         if (successPublish) messageText = 'Exam published successfully!';

         setMessage({
            type: 'success',
            text: messageText
         });
         setShowModal(false);
         setShowDeleteModal(false);
         setExamToDelete(null);
         setTitle('');
         setDescription('');
         setDurationMinutes('');
         setScheduledDate('');
         setAssignedStudentIds([]);
         setSelectedSubjectId(teacherAssignedSubjects.length > 0 ? teacherAssignedSubjects[0]._id : '');
         const firstSubjectQuestionSets = teacherAssignedSubjects.length > 0 ?
            teacherOwnedQuestionSets.filter(qSet => {
               if (typeof qSet.subject === 'object' && qSet.subject._id) {
                  return qSet.subject._id === teacherAssignedSubjects[0]._id;
               }
               return qSet.subject === teacherAssignedSubjects[0]._id;
            }) : [];
         setSelectedQuestionSetId(firstSubjectQuestionSets.length > 0 ? firstSubjectQuestionSets[0]._id : '');

         dispatch(listMyExams());
         dispatch({ type: EXAM_CREATE_RESET });
         dispatch({ type: EXAM_UPDATE_RESET });
      }
      if (errorCreate || errorUpdate || errorDelete || errorPublish) {
         setMessage({
            type: 'error',
            text: `Error: ${errorCreate || errorUpdate || errorDelete || errorPublish}`
         });
      }
   }, [dispatch, successCreate, errorCreate, successUpdate, errorUpdate, successDelete, errorDelete, successPublish, errorPublish, teacherAssignedSubjects, teacherOwnedQuestionSets]);

   const openCreateModal = () => {
      setEditMode(false);
      setExamId(null);
      setTitle('');
      setDescription('');
      setDurationMinutes('');
      setScheduledDate('');
      setAssignedStudentIds([]);
      setMessage(null);
      setSelectedSubjectId(teacherAssignedSubjects.length > 0 ? teacherAssignedSubjects[0]._id : '');
      const firstSubjectQuestionSets = teacherAssignedSubjects.length > 0 ?
         teacherOwnedQuestionSets.filter(qSet => {
            if (typeof qSet.subject === 'object' && qSet.subject._id) {
               return qSet.subject._id === teacherAssignedSubjects[0]._id;
            }
            return qSet.subject === teacherAssignedSubjects[0]._id;
         }) : [];
      setSelectedQuestionSetId(firstSubjectQuestionSets.length > 0 ? firstSubjectQuestionSets[0]._id : '');
      setShowModal(true);
   };

   const submitHandler = (e) => {
      e.preventDefault();

      if (!selectedSubjectId || !selectedQuestionSetId || !title || !durationMinutes || !scheduledDate) {
         setMessage({
            type: 'error',
            text: 'Please fill all required fields.'
         });
         return;
      }

      if (editMode && !examId) {
         setMessage({
            type: 'error',
            text: 'Error: No exam ID found for editing.'
         });
         return;
      }

      const examData = {
         title,
         description,
         subjectId: selectedSubjectId,
         questionSetId: selectedQuestionSetId,
         durationMinutes: Number(durationMinutes),
         scheduledDate,
         assignedStudentIds: assignedStudentIds.filter(Boolean),
      };

      if (editMode) {
         dispatch(updateExam(examId, examData));
      } else {
         dispatch(createExam(examData));
      }
   };

   const openDeleteModal = (exam) => {
      if (exam.status === 'active' || exam.status === 'completed') {
         setMessage({
            type: 'error',
            text: 'Cannot delete an active or completed exam.'
         });
         return;
      }
      setExamToDelete(exam);
      setShowDeleteModal(true);
   };

   const handleDeleteConfirm = () => {
      if (examToDelete) {
         dispatch(deleteExam(examToDelete._id));
      }
   };

   const handleDeleteCancel = () => {
      setShowDeleteModal(false);
      setExamToDelete(null);
   };

   const handlePublish = (examId) => {
      const exam = exams.find(exam => exam._id === examId);
      if (exam && exam.status === 'draft') {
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
         setMessage({
            type: 'success',
            text: `Exam "${examToPublish.title}" has been published successfully!`
         });
      } catch (error) {
         console.error('Error publishing exam:', error);
         setMessage({
            type: 'error',
            text: 'Failed to publish exam. Please try again.'
         });
      } finally {
         setPublishLoading(false);
      }
   };

   const handlePublishCancel = () => {
      setShowPublishModal(false);
      setExamToPublish(null);
   };

   const handleEdit = (exam) => {
      if (exam.status !== 'draft') {
         setMessage({
            type: 'error',
            text: 'Only exams in "draft" status can be edited.'
         });
         return;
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

      const studentIds = exam.assignedStudents.map(student =>
         typeof student === 'object' ? student._id : student
      );
      setAssignedStudentIds(studentIds);
      setMessage(null);
      setShowModal(true);
   };

   const handleModalCancel = () => {
      setShowModal(false);
      dispatch({ type: EXAM_CREATE_RESET });
      dispatch({ type: EXAM_UPDATE_RESET });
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
         case 'date': return ArrowUpDown;
         default: return ArrowUpDown;
      }
   };

   const formatDateTime = (dateString) => {
      const date = new Date(dateString);
      return {
         date: date.toLocaleDateString(),
         time: date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
   };

   useEffect(() => {
      if (message) {
         const timer = setTimeout(() => setMessage(null), 5000);
         return () => clearTimeout(timer);
      }
   }, [message]);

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
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 py-36 px-6 font-inter">
         <div className="max-w-7xl mx-auto">
            {/* Header Section */}
            <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-3xl p-8 mb-8">
               <div className="flex flex-col md:flex-row items-start md:items-center justify-between">
                  <div className="flex items-center space-x-4">
                     <Link
                        to="/teacher/dashboard"
                        className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-3 hover:bg-white/15 transition-all duration-300"
                     >
                        <ArrowLeft className="w-6 h-6 text-white" />
                     </Link>
                     <div>
                        <h1 className="text-4xl md:text-5xl font-bold text-white mb-2">
                           Exam Management
                        </h1>
                        <p className="text-white/70">Create and manage your examinations</p>
                     </div>
                  </div>
                  <div className="mt-6 md:mt-0 flex items-center space-x-4">
                     <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl px-6 py-3">
                        <p className="text-white/80 text-sm">Total Exams</p>
                        <p className="text-white font-semibold text-xl">{exams?.length || 0}</p>
                     </div>
                  </div>
               </div>
            </div>

            {/* Messages */}
            {message && (
               <div className={`backdrop-blur-2xl ${message.type === 'error' ? 'bg-red-500/10 border-red-400/30' : 'bg-green-500/10 border-green-400/30'} border rounded-2xl p-6 mb-8`}>
                  <div className="flex items-center space-x-3">
                     {message.type === 'error' ?
                        <XCircle className="w-6 h-6 text-red-400" /> :
                        <CheckCircle className="w-6 h-6 text-green-400" />
                     }
                     <div>
                        <p className={`${message.type === 'error' ? 'text-red-300' : 'text-green-300'} font-semibold`}>
                           {message.type === 'error' ? 'Error' : 'Success'}
                        </p>
                        <p className={`${message.type === 'error' ? 'text-red-200' : 'text-green-200'}`}>
                           {message.text}
                        </p>
                     </div>
                  </div>
               </div>
            )}

            {/* Loading States for actions */}
            {(loadingDelete || loadingPublish || errorDelete || errorPublish || errorExams) && (
               <div className="backdrop-blur-2xl bg-white/10 border border-white/20 rounded-2xl p-6 mb-8">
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
            <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-3xl p-6 mb-8 relative z-40">
               <div className="flex flex-col md:flex-row gap-4">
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
                     {/* Custom dropdown arrow */}
                     <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
                        <svg
                           className={`w-5 h-5 text-white/60 transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : 'rotate-0'}`}
                           fill="none"
                           stroke="currentColor"
                           viewBox="0 0 24 24"
                        >
                           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                     </div>
                     {/* Dropdown Menu */}
                     {isDropdownOpen && (
                        <div className="absolute top-full mt-2 w-full z-[9999]">
                           <div className="bg-white/20 backdrop-blur-xl border border-white/30 rounded-2xl p-2 shadow-2xl max-h-60 overflow-y-auto">
                              <div
                                 onClick={() => handleCourseFilter('all')}
                                 className="p-3 text-white rounded-xl cursor-pointer hover:bg-white/20 transition-all duration-200 flex items-center justify-between"
                              >
                                 <span>All Courses</span>
                                 {filterCourse === 'all' && (
                                    <CheckCircle className="w-4 h-4 text-green-400" />
                                 )}
                              </div>
                              {availableCourses.map(course => (
                                 <div
                                    key={course._id}
                                    onClick={() => handleCourseFilter(course._id)}
                                    className="p-3 text-white rounded-xl cursor-pointer hover:bg-white/20 transition-all duration-200 flex items-center justify-between"
                                 >
                                    <span>{course.code}</span>
                                    {filterCourse === course._id && (
                                       <CheckCircle className="w-4 h-4 text-green-400" />
                                    )}
                                 </div>
                              ))}
                           </div>
                        </div>
                     )}
                  </div>
               </div>
            </div>

            {/* Exams Table */}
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
                  <div className="p-6 border-b border-white/10">
                     <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                           <div className="backdrop-blur-xl bg-gradient-to-r from-blue-500/20 to-purple-500/20 border border-blue-400/30 rounded-2xl p-3">
                              <Layers className="w-6 h-6 text-blue-300" />
                           </div>
                           <h2 className="text-2xl font-bold text-white">Your Exams</h2>
                        </div>
                        <button
                           onClick={openCreateModal}
                           className="backdrop-blur-xl bg-gradient-to-r from-purple-500/20 to-blue-500/20 hover:from-purple-500/30 hover:to-blue-500/30 border border-purple-400/30 text-purple-300 px-6 py-3 rounded-2xl font-medium transition-all duration-300 flex items-center space-x-2 cursor-pointer"
                        >
                           <PlusCircle className="w-5 h-5" />
                           <span>Create New Exam</span>
                        </button>
                     </div>
                  </div>

                  {filteredAndSortedExams.length === 0 ? (
                     <div className="p-12 text-center">
                        <FileText className="w-16 h-16 text-white/30 mx-auto mb-4" />
                        <p className="text-white/70 text-lg">No exams found</p>
                        <p className="text-white/50">
                           {searchTerm ? 'Try adjusting your search terms' : 'Create your first exam to get started'}
                        </p>
                     </div>
                  ) : (
                     <div className="w-full overflow-x-hidden">
                        <table className="w-full">
                           <thead className="bg-white/10 border-b border-white/20">
                              <tr>
                                 <th className="text-center p-6 text-white font-semibold align-middle">
                                    <div className="flex items-center justify-center space-x-2">
                                       <span>Title</span>
                                       <button
                                          onClick={handleSortToggle}
                                          className="ml-2 p-1 rounded-lg hover:bg-white/10 transition-all duration-200"
                                          title={`Sort ${sortOrder === 'date' ? 'A-Z' : sortOrder === 'asc' ? 'Z-A' : 'Date'}`}
                                       >
                                          {React.createElement(getSortIcon(), {
                                             className: `w-4 h-4 ${sortOrder !== 'date' ? 'text-purple-400' : 'text-white/60'}`
                                          })}
                                       </button>
                                    </div>
                                 </th>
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
                                 const isDraft = exam.status === 'draft';
                                 const isPublished = exam.status === 'published';
                                 const isActive = exam.status === 'active';
                                 const isCompleted = exam.status === 'completed';

                                 let statusText;
                                 let statusColor;

                                 if (isCompleted) {
                                    statusText = 'Completed';
                                    statusColor = 'bg-red-500/20 text-red-300 border-red-400/30';
                                 } else if (isActive) {
                                    statusText = 'Active';
                                    statusColor = 'bg-blue-500/20 text-blue-300 border-blue-400/30';
                                 } else if (isPublished) {
                                    statusText = 'Published';
                                    statusColor = 'bg-green-500/20 text-green-300 border-green-400/30';
                                 } else {
                                    statusText = 'Draft';
                                    statusColor = 'bg-yellow-500/20 text-yellow-300 border-yellow-400/30';
                                 }

                                 return (
                                    <tr
                                       key={exam._id}
                                       className={`border-b border-white/10 hover:bg-white/5 transition-colors align-middle ${index % 2 === 0 ? 'bg-white/2' : ''}`}
                                    >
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
                                                <div className="text-xs opacity-80">
                                                   Sem {exam.subject.semester}
                                                </div>
                                             </div>
                                          ) : (
                                             <span className="text-white/50">N/A</span>
                                          )}
                                       </td>
                                       <td className="p-6 align-middle text-center">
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
                                          <span className={`inline-flex px-3 py-1 rounded-full text-xs font-medium border ${statusColor}`}>
                                             {statusText}
                                          </span>
                                       </td>
                                       <td className="p-6 align-middle">
                                          <div className="flex items-center justify-center space-x-1">
                                             {/* Publish Button */}
                                             <div className="relative group">
                                                <button
                                                   onClick={() => handlePublish(exam._id)}
                                                   disabled={!isDraft || loadingPublish}
                                                   className={`backdrop-blur-xl border w-10 h-10 rounded-lg font-medium transition-all duration-300 flex items-center justify-center ${!isDraft
                                                      ? 'bg-gray-500/20 border-gray-400/30 text-gray-400 cursor-not-allowed opacity-50'
                                                      : 'bg-green-500/20 hover:bg-green-500/30 border-green-400/30 text-green-300 hover:scale-105 cursor-pointer'
                                                      }`}
                                                >
                                                   <Share className="w-4 h-4" />
                                                </button>
                                                <div className="absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 px-3 py-2 backdrop-blur-xl bg-white/20 border border-white/20 text-white text-sm rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50">
                                                   {!isDraft ? 'Cannot Publish' : 'Publish Exam'}
                                                   <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-white/20"></div>
                                                </div>
                                             </div>

                                             {/* Edit Button */}
                                             <div className="relative group">
                                                <button
                                                   onClick={() => handleEdit(exam)}
                                                   disabled={!isDraft || loadingUpdate}
                                                   className={`backdrop-blur-xl border w-10 h-10 rounded-lg font-medium transition-all duration-300 flex items-center justify-center ${!isDraft
                                                      ? 'bg-gray-500/20 border-gray-400/30 text-gray-400 cursor-not-allowed opacity-50'
                                                      : 'bg-blue-500/20 hover:bg-blue-500/30 border-blue-400/30 text-blue-300 cursor-pointer hover:scale-105'
                                                      }`}
                                                >
                                                   <Edit3 className="w-4 h-4" />
                                                </button>
                                                <div className="absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 px-3 py-2 backdrop-blur-xl bg-white/20 border border-white/20 text-white text-sm rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50">
                                                   {!isDraft ? 'Cannot Edit' : 'Edit Exam'}
                                                   <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-white/20"></div>
                                                </div>
                                             </div>

                                             {/* Delete Button */}
                                             <div className="relative group">
                                                <button
                                                   onClick={() => openDeleteModal(exam)}
                                                   disabled={isActive || isCompleted || loadingDelete}
                                                   className={`backdrop-blur-xl border w-10 h-10 rounded-lg font-medium transition-all duration-300 flex items-center justify-center ${isActive || isCompleted
                                                      ? 'bg-gray-500/20 border-gray-400/30 text-gray-400 cursor-not-allowed opacity-50'
                                                      : 'bg-red-500/20 hover:bg-red-500/30 border-red-400/30 text-red-300 cursor-pointer hover:scale-105'
                                                      }`}
                                                >
                                                   <Trash2 className="w-4 h-4" />
                                                </button>
                                                <div className="absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 px-3 py-2 backdrop-blur-xl bg-white/20 border border-white/20 text-white text-sm rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50">
                                                   {isActive || isCompleted ? 'Cannot Delete' : 'Delete Exam'}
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
                  )}
               </div>
            )}

            {/* Create/Edit Modal */}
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
            />

            {/* Delete Confirmation Modal */}
            <DeleteConfirmationModal
               showModal={showDeleteModal}
               title="Delete Exam"
               message="Are you sure you want to delete this exam?"
               itemName={examToDelete ? examToDelete.title : ""}
               warningText="This action cannot be undone and will remove all associated data."
               confirmText="Delete Exam"
               loading={loadingDelete}
               onConfirm={handleDeleteConfirm}
               onCancel={handleDeleteCancel}
            />

            {/* Publish Confirmation Modal */}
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
               confirmText="Publish Exam"
               cancelText="Cancel"
               loading={publishLoading}
               onConfirm={handlePublishConfirm}
               onCancel={handlePublishCancel}
            />
         </div>
      </div>
   );
};

export default TeacherExamCreation;
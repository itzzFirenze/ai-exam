import React, { useEffect, useState, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { createExam, listMyExams, deleteExam } from '../../redux/actions/examActions';
import { listSubjects } from '../../redux/actions/subjectActions';
import { listQuestionSets } from '../../redux/actions/questionActions';
import { listStudentProfiles } from '../../redux/actions/userActions';
import { PlusCircle, Calendar, Clock, Users, BookOpen, FileText, Trash2, Edit3, X } from 'lucide-react';

import { EXAM_CREATE_RESET } from '../../redux/constants/examConstants';

const TeacherExamCreation = () => {
   const [showModal, setShowModal] = useState(false);
   const [editMode, setEditMode] = useState(false);
   const [examId, setExamId] = useState(null);

   const [title, setTitle] = useState('');
   const [description, setDescription] = useState('');
   const [selectedSubjectId, setSelectedSubjectId] = useState('');
   const [selectedQuestionSetId, setSelectedQuestionSetId] = useState('');
   const [durationMinutes, setDurationMinutes] = useState('');
   const [scheduledDate, setScheduledDate] = useState('');
   const [assignedStudentIds, setAssignedStudentIds] = useState([]);
   const [message, setMessage] = useState(null);

   const dispatch = useDispatch();
   const navigate = useNavigate();

   const userLogin = useSelector((state) => state.userLogin);
   const { userInfo, loading: userLoading } = userLogin;

   const subjectList = useSelector((state) => state.subjectList);
   const { loading: loadingSubjects, error: errorSubjects, subjects = [] } = subjectList;

   const questionSetList = useSelector((state) => state.questionSetList);
   const { loading: loadingQuestionSets, error: errorQuestionSets, questionSets = [] } = questionSetList;

   const studentProfileList = useSelector((state) => state.studentProfileList);
   const { loading: loadingStudents, error: errorStudents, students: allStudents = [] } = studentProfileList;

   const examCreate = useSelector((state) => state.examCreate);
   const { loading: loadingCreate, error: errorCreate, success: successCreate, exam: createdExam } = examCreate;

   const examListMy = useSelector((state) => state.examListMy);
   const { loading: loadingExams, error: errorExams, exams = [] } = examListMy;

   const examDelete = useSelector((state) => state.examDelete);
   const { loading: loadingDelete, error: errorDelete, success: successDelete } = examDelete;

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

   // Filter students based on selected subject
   const eligibleStudents = useMemo(() => {
      if (!selectedSubjectId || !allStudents.length) return [];
      
      return allStudents.filter(student => {
         // Check if the student has enrolled in the selected subject
         return student.enrolledSubjects && 
                student.enrolledSubjects.some(subject => {
                   // Handle both populated objects and direct ObjectId strings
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
      if (teacherOwnedQuestionSets.length > 0 && !selectedQuestionSetId) {
         setSelectedQuestionSetId(teacherOwnedQuestionSets[0]._id);
      }
   }, [teacherAssignedSubjects, teacherOwnedQuestionSets, selectedSubjectId, selectedQuestionSetId]);

   // Select all eligible students by default when subject changes
   useEffect(() => {
      const eligibleIds = eligibleStudents.map(student => student._id);
      setAssignedStudentIds(eligibleIds);
   }, [eligibleStudents]);

   // Handle exam creation/deletion success
   useEffect(() => {
      if (successCreate || successDelete) {
         setMessage(successCreate ? 'Exam created successfully!' : 'Exam deleted successfully!');
         setShowModal(false);
         setTitle('');
         setDescription('');
         setDurationMinutes('');
         setScheduledDate('');
         setAssignedStudentIds([]);
         setSelectedSubjectId(teacherAssignedSubjects.length > 0 ? teacherAssignedSubjects[0]._id : '');
         setSelectedQuestionSetId(teacherOwnedQuestionSets.length > 0 ? teacherOwnedQuestionSets[0]._id : '');

         dispatch(listMyExams());
         dispatch({ type: EXAM_CREATE_RESET });
      }
      if (errorCreate || errorDelete) {
         setMessage(`Error: ${errorCreate || errorDelete}`);
      }
   }, [dispatch, successCreate, errorCreate, successDelete, errorDelete, teacherAssignedSubjects, teacherOwnedQuestionSets]);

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
      setSelectedQuestionSetId(teacherOwnedQuestionSets.length > 0 ? teacherOwnedQuestionSets[0]._id : '');
      setShowModal(true);
   };

   const submitHandler = (e) => {
      e.preventDefault();
      if (!selectedSubjectId || !selectedQuestionSetId || !title || !durationMinutes || !scheduledDate) {
         setMessage('Please fill all required fields.');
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
         setMessage('Update functionality not yet implemented.');
      } else {
         dispatch(createExam(examData));
      }
   };

   const deleteHandler = (id) => {
      if (window.confirm('Are you sure you want to delete this exam?')) {
         dispatch(deleteExam(id));
      }
   };

   const handleStudentToggle = (studentId) => {
      setAssignedStudentIds(prev => {
         if (prev.includes(studentId)) {
            return prev.filter(id => id !== studentId);
         } else {
            return [...prev, studentId];
         }
      });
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
               <div className="animate-pulse flex items-center space-x-3">
                  <div className="w-6 h-6 bg-white/30 rounded-full"></div>
                  <div className="text-white text-lg">Loading...</div>
               </div>
            </div>
         </div>
      );
   }

   return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 py-36 px-6">
         <div className="max-w-7xl mx-auto">
            {/* Header Section */}
            <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-3xl p-8 mb-8 select-none">
               <div className="flex flex-col md:flex-row items-start md:items-center justify-between">
                  <div>
                     <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
                        Exam Management
                     </h1>
                     <p className="text-white/70 text-lg">Create and manage your examinations</p>
                  </div>
                  <button 
                     onClick={openCreateModal}
                     className="mt-6 md:mt-0 group relative backdrop-blur-xl bg-gradient-to-r from-green-500/20 to-emerald-500/20 border border-green-400/30 rounded-2xl px-8 py-4 hover:from-green-500/30 hover:to-emerald-500/30 hover:border-white/40 transition-all duration-300 hover:scale-105"
                  >
                     <div className="flex items-center space-x-3">
                        <PlusCircle className="w-6 h-6 text-white" />
                        <span className="text-white font-semibold">Create New Exam</span>
                     </div>
                  </button>
               </div>
            </div>

            {/* Message Alert */}
            {message && (
               <div className={`backdrop-blur-2xl ${message.includes('Error') ? 'bg-red-500/20 border-red-400/30' : 'bg-green-500/20 border-green-400/30'} border rounded-2xl p-6 mb-8`}>
                  <div className="flex items-center space-x-3">
                     <div className={`w-2 h-2 rounded-full ${message.includes('Error') ? 'bg-red-400' : 'bg-green-400'}`}></div>
                     <p className="text-white font-medium">{message}</p>
                  </div>
               </div>
            )}

            {/* Loading States */}
            {(loadingDelete || errorDelete || errorExams) && (
               <div className="backdrop-blur-2xl bg-white/10 border border-white/20 rounded-2xl p-6 mb-8">
                  {loadingDelete && (
                     <div className="flex items-center space-x-3 text-white">
                        <div className="animate-pulse w-4 h-4 bg-white/30 rounded-full"></div>
                        <span>Processing delete request...</span>
                     </div>
                  )}
                  {errorDelete && (
                     <div className="flex items-center space-x-3">
                        <div className="w-2 h-2 rounded-full bg-red-400"></div>
                        <p className="text-red-300">{errorDelete}</p>
                     </div>
                  )}
                  {errorExams && (
                     <div className="flex items-center space-x-3">
                        <div className="w-2 h-2 rounded-full bg-red-400"></div>
                        <p className="text-red-300">{errorExams}</p>
                     </div>
                  )}
               </div>
            )}

            {/* Exams Table */}
            <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-3xl p-8">
               {loadingExams ? (
                  <div className="flex items-center justify-center py-12">
                     <div className="flex items-center space-x-3 text-white">
                        <div className="animate-pulse w-6 h-6 bg-white/30 rounded-full"></div>
                        <span className="text-lg">Loading exams...</span>
                     </div>
                  </div>
               ) : exams.length === 0 ? (
                  <div className="text-center py-12">
                     <FileText className="w-16 h-16 text-white/30 mx-auto mb-4" />
                     <p className="text-white/70 text-xl">No exams created yet</p>
                     <p className="text-white/50 text-sm mt-2">Click "Create New Exam" to get started</p>
                  </div>
               ) : (
                  <div className="overflow-x-auto">
                     <table className="w-full">
                        <thead>
                           <tr className="border-b border-white/10">
                              <th className="text-left py-4 px-6 text-white font-semibold">Title</th>
                              <th className="text-left py-4 px-6 text-white font-semibold">Subject</th>
                              <th className="text-left py-4 px-6 text-white font-semibold">Questions</th>
                              <th className="text-left py-4 px-6 text-white font-semibold">Duration</th>
                              <th className="text-left py-4 px-6 text-white font-semibold">Scheduled Date</th>
                              <th className="text-left py-4 px-6 text-white font-semibold">Students</th>
                              <th className="text-left py-4 px-6 text-white font-semibold">Status</th>
                              <th className="text-left py-4 px-6 text-white font-semibold">Actions</th>
                           </tr>
                        </thead>
                        <tbody>
                           {exams.map((exam) => (
                              <tr key={exam._id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                                 <td className="py-4 px-6 text-white font-medium">{exam.title}</td>
                                 <td className="py-4 px-6 text-white/80">
                                    {exam.listSubjects
                                       ? `${exam.subject.name} (${exam.subject.code})`
                                       : 'N/A'}
                                 </td>
                                 <td className="py-4 px-6 text-white/80">
                                    <div className="flex items-center space-x-2">
                                       <FileText className="w-4 h-4" />
                                       <span>
                                          {exam.questionSet
                                             ? exam.questionSet.totalQuestions
                                             : 'N/A'}
                                       </span>
                                    </div>
                                 </td>
                                 <td className="py-4 px-6 text-white/80">
                                    <div className="flex items-center space-x-2">
                                       <Clock className="w-4 h-4" />
                                       <span>{exam.durationMinutes} min</span>
                                    </div>
                                 </td>
                                 <td className="py-4 px-6 text-white/80">
                                    <div className="flex items-center space-x-2">
                                       <Calendar className="w-4 h-4" />
                                       <span>{new Date(exam.scheduledDate).toLocaleDateString()}</span>
                                    </div>
                                 </td>
                                 <td className="py-4 px-6 text-white/80">
                                    <div className="flex items-center space-x-2">
                                       <Users className="w-4 h-4" />
                                       <span>
                                          {exam.assignedStudents && exam.assignedStudents.length > 0
                                             ? exam.assignedStudents.length
                                             : 0} students
                                       </span>
                                    </div>
                                 </td>
                                 <td className="py-4 px-6">
                                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                       exam.status === 'active' 
                                          ? 'bg-green-500/20 text-green-300 border border-green-400/30'
                                          : exam.status === 'scheduled'
                                          ? 'bg-blue-500/20 text-blue-300 border border-blue-400/30'
                                          : 'bg-gray-500/20 text-gray-300 border border-gray-400/30'
                                    }`}>
                                       {exam.status}
                                    </span>
                                 </td>
                                 <td className="py-4 px-6">
                                    <button
                                       onClick={() => deleteHandler(exam._id)}
                                       disabled={loadingDelete}
                                       className="group relative backdrop-blur-xl bg-red-500/20 border border-red-400/30 rounded-xl p-2 hover:bg-red-500/30 hover:border-white/40 transition-all duration-300 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                       <Trash2 className="w-4 h-4 text-red-300" />
                                    </button>
                                 </td>
                              </tr>
                           ))}
                        </tbody>
                     </table>
                  </div>
               )}
            </div>

            {/* Modal */}
            {showModal && (
               <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-6">
                  <div className="backdrop-blur-2xl bg-white/10 border border-white/20 rounded-3xl p-8 max-w-4xl w-full max-h-[90vh] overflow-y-auto">
                     {/* Modal Header */}
                     <div className="flex items-center justify-between mb-8">
                        <div>
                           <h2 className="text-3xl font-bold text-white mb-2">
                              {editMode ? 'Edit Exam' : 'Create New Exam'}
                           </h2>
                           <p className="text-white/70">Configure your examination details</p>
                        </div>
                        <button
                           onClick={() => setShowModal(false)}
                           disabled={loadingCreate}
                           className="group relative backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl p-3 hover:bg-white/15 transition-all duration-300 hover:scale-105 disabled:opacity-50"
                        >
                           <X className="w-6 h-6 text-white" />
                        </button>
                     </div>

                     {/* Loading/Error States */}
                     {loadingCreate && (
                        <div className="backdrop-blur-2xl bg-blue-500/20 border border-blue-400/30 rounded-2xl p-4 mb-6">
                           <div className="flex items-center space-x-3 text-white">
                              <div className="animate-pulse w-4 h-4 bg-white/30 rounded-full"></div>
                              <span>Creating exam...</span>
                           </div>
                        </div>
                     )}
                     {errorCreate && (
                        <div className="backdrop-blur-2xl bg-red-500/20 border border-red-400/30 rounded-2xl p-4 mb-6">
                           <div className="flex items-center space-x-3">
                              <div className="w-2 h-2 rounded-full bg-red-400"></div>
                              <p className="text-red-300">{errorCreate}</p>
                           </div>
                        </div>
                     )}

                     <form onSubmit={submitHandler} className="space-y-8">
                        {/* Basic Information */}
                        <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-2xl p-6">
                           <h3 className="text-xl font-semibold text-white mb-6 flex items-center space-x-2">
                              <FileText className="w-5 h-5" />
                              <span>Basic Information</span>
                           </h3>
                           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                              <div>
                                 <label className="block text-white font-medium mb-2">Title *</label>
                                 <input
                                    type="text"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    required
                                    className="w-full backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/50 focus:outline-none focus:border-blue-400/50 focus:bg-white/15 transition-all"
                                    placeholder="Enter exam title"
                                 />
                              </div>
                              <div>
                                 <label className="block text-white font-medium mb-2">Duration (Minutes) *</label>
                                 <input
                                    type="number"
                                    value={durationMinutes}
                                    onChange={(e) => setDurationMinutes(e.target.value)}
                                    required
                                    min="1"
                                    className="w-full backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/50 focus:outline-none focus:border-blue-400/50 focus:bg-white/15 transition-all"
                                    placeholder="e.g., 60"
                                 />
                              </div>
                           </div>
                           <div className="mt-6">
                              <label className="block text-white font-medium mb-2">Description</label>
                              <textarea
                                 value={description}
                                 onChange={(e) => setDescription(e.target.value)}
                                 rows="3"
                                 className="w-full backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/50 focus:outline-none focus:border-blue-400/50 focus:bg-white/15 transition-all resize-none"
                                 placeholder="Optional exam description"
                              />
                           </div>
                        </div>

                        {/* Subject and Question Set */}
                        <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-2xl p-6">
                           <h3 className="text-xl font-semibold text-white mb-6 flex items-center space-x-2">
                              <BookOpen className="w-5 h-5" />
                              <span>Subject & Questions</span>
                           </h3>
                           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                              <div>
                                 <label className="block text-white font-medium mb-2">Subject *</label>
                                 {loadingSubjects ? (
                                    <div className="flex items-center space-x-3 text-white/70">
                                       <div className="animate-pulse w-4 h-4 bg-white/30 rounded-full"></div>
                                       <span>Loading subjects...</span>
                                    </div>
                                 ) : errorSubjects ? (
                                    <p className="text-red-300">{errorSubjects}</p>
                                 ) : teacherAssignedSubjects.length === 0 ? (
                                    <p className="text-white/70">No subjects assigned to you.</p>
                                 ) : (
                                    <select
                                       value={selectedSubjectId}
                                       onChange={(e) => setSelectedSubjectId(e.target.value)}
                                       required
                                       className="w-full backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-400/50 focus:bg-white/15 transition-all"
                                    >
                                       {teacherAssignedSubjects.map(subject => (
                                          <option key={subject._id} value={subject._id} className="bg-slate-800">
                                             {subject.name} ({subject.code})
                                          </option>
                                       ))}
                                    </select>
                                 )}
                              </div>
                              <div>
                                 <label className="block text-white font-medium mb-2">Question Set *</label>
                                 {loadingQuestionSets ? (
                                    <div className="flex items-center space-x-3 text-white/70">
                                       <div className="animate-pulse w-4 h-4 bg-white/30 rounded-full"></div>
                                       <span>Loading question sets...</span>
                                    </div>
                                 ) : errorQuestionSets ? (
                                    <p className="text-red-300">{errorQuestionSets}</p>
                                 ) : teacherOwnedQuestionSets.length === 0 ? (
                                    <div className="text-white/70">
                                       <p>No question sets created by you.</p>
                                       <a href="/teacher/questions" className="text-blue-300 hover:text-blue-200 underline">
                                          Create one first
                                       </a>
                                    </div>
                                 ) : (
                                    <select
                                       value={selectedQuestionSetId}
                                       onChange={(e) => setSelectedQuestionSetId(e.target.value)}
                                       required
                                       className="w-full backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-400/50 focus:bg-white/15 transition-all"
                                    >
                                       {teacherOwnedQuestionSets.map(qSet => (
                                          <option key={qSet._id} value={qSet._id} className="bg-slate-800">
                                             {qSet.name} ({qSet.totalQuestions} Questions)
                                          </option>
                                       ))}
                                    </select>
                                 )}
                              </div>
                           </div>
                        </div>

                        {/* Schedule */}
                        <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-2xl p-6">
                           <h3 className="text-xl font-semibold text-white mb-6 flex items-center space-x-2">
                              <Calendar className="w-5 h-5" />
                              <span>Schedule</span>
                           </h3>
                           <div>
                              <label className="block text-white font-medium mb-2">Scheduled Date/Time *</label>
                              <input
                                 type="datetime-local"
                                 value={scheduledDate}
                                 onChange={(e) => setScheduledDate(e.target.value)}
                                 required
                                 className="w-full md:w-1/2 backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-400/50 focus:bg-white/15 transition-all"
                              />
                           </div>
                        </div>

                        {/* Student Assignment */}
                        <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-2xl p-6">
                           <h3 className="text-xl font-semibold text-white mb-4 flex items-center space-x-2">
                              <Users className="w-5 h-5" />
                              <span>Assign Students</span>
                           </h3>
                           <p className="text-white/70 text-sm mb-6">
                              All students enrolled in the selected subject are selected by default. Click to deselect individual students.
                           </p>
                           {loadingStudents ? (
                              <div className="flex items-center space-x-3 text-white/70">
                                 <div className="animate-pulse w-4 h-4 bg-white/30 rounded-full"></div>
                                 <span>Loading students...</span>
                              </div>
                           ) : errorStudents ? (
                              <p className="text-red-300">{errorStudents}</p>
                           ) : eligibleStudents.length === 0 ? (
                              <p className="text-white/70">No students are enrolled in the selected subject.</p>
                           ) : (
                              <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-4 max-h-80 overflow-y-auto">
                                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                                    {eligibleStudents.map(studentProfile => (
                                       <div 
                                          key={studentProfile._id} 
                                          className={`backdrop-blur-xl border rounded-xl p-4 transition-all duration-300 cursor-pointer hover:scale-105 ${
                                             assignedStudentIds.includes(studentProfile._id)
                                                ? 'bg-green-500/20 border-green-400/30'
                                                : 'bg-white/5 border-white/10'
                                          }`}
                                          onClick={() => handleStudentToggle(studentProfile._id)}
                                       >
                                          <div className="flex items-center justify-between">
                                             <div className="flex-1">
                                                <p className="text-white font-medium text-sm">
                                                   {`${studentProfile.firstName} ${studentProfile.lastName}`}
                                                </p>
                                                <p className="text-white/60 text-xs mt-1">
                                                   {studentProfile.registrationNo || studentProfile.user?.email}
                                                </p>
                                             </div>
                                             <div className={`w-3 h-3 rounded-full ${
                                                assignedStudentIds.includes(studentProfile._id)
                                                   ? 'bg-green-400'
                                                   : 'bg-white/30'
                                             }`}></div>
                                          </div>
                                       </div>
                                    ))}
                                 </div>
                              </div>
                           )}
                        </div>

                        {/* Form Actions */}
                        <div className="flex flex-col sm:flex-row justify-end space-y-4 sm:space-y-0 sm:space-x-4 pt-6 border-t border-white/10">
                           <button
                              type="button"
                              onClick={() => setShowModal(false)}
                              disabled={loadingCreate}
                              className="group relative backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl px-8 py-4 hover:bg-white/15 transition-all duration-300 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                           >
                              <span className="text-white font-semibold">Cancel</span>
                           </button>
                           <button
                              type="submit"
                              disabled={loadingCreate}
                              className="group relative backdrop-blur-xl bg-gradient-to-r from-blue-500/20 to-cyan-500/20 border border-blue-400/30 rounded-2xl px-8 py-4 hover:from-blue-500/30 hover:to-cyan-500/30 hover:border-white/40 transition-all duration-300 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                           >
                              <div className="flex items-center space-x-3">
                                 {loadingCreate ? (
                                    <div className="animate-pulse w-5 h-5 bg-white/30 rounded-full"></div>
                                 ) : (
                                    <PlusCircle className="w-5 h-5 text-white" />
                                 )}
                                 <span className="text-white font-semibold">
                                    {loadingCreate
                                       ? 'Creating...'
                                       : editMode
                                          ? 'Update Exam'
                                          : 'Create Exam'}
                                 </span>
                              </div>
                           </button>
                        </div>
                     </form>
                  </div>
               </div>
            )}
         </div>
      </div>
   );
};

export default TeacherExamCreation;
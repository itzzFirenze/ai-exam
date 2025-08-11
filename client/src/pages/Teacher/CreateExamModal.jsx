// CreateExamModal.js
import React, { useEffect } from 'react';
import { useSelector } from 'react-redux';
import {
   PlusCircle,
   Calendar,
   Users,
   BookOpen,
   FileText,
   X,
   XCircle
} from 'lucide-react';

const CreateExamModal = ({
   showModal,
   editMode = false,
   title,
   setTitle,
   description,
   setDescription,
   selectedSubjectId,
   setSelectedSubjectId,
   selectedQuestionSetId,
   setSelectedQuestionSetId,
   durationMinutes,
   setDurationMinutes,
   scheduledDate,
   setScheduledDate,
   assignedStudentIds,
   setAssignedStudentIds,
   onSubmit,
   onCancel,
   teacherAssignedSubjects,
   filteredQuestionSets,
   eligibleStudents
}) => {
   const examCreate = useSelector((state) => state.examCreate);
   const { loading: loadingCreate, error: errorCreate } = examCreate;

   const subjectList = useSelector((state) => state.subjectList);
   const { loading: loadingSubjects, error: errorSubjects } = subjectList;

   const questionSetList = useSelector((state) => state.questionSetList);
   const { loading: loadingQuestionSets, error: errorQuestionSets } = questionSetList;

   const studentProfileList = useSelector((state) => state.studentProfileList);
   const { loading: loadingStudents, error: errorStudents } = studentProfileList;

   useEffect(() => {
      if (showModal) {
         const scrollY = window.scrollY;

         document.body.style.position = 'fixed';
         document.body.style.top = `-${scrollY}px`;
         document.body.style.left = '0';
         document.body.style.right = '0';
         document.body.style.overflow = 'hidden';
         document.body.style.width = '100%';

         return () => {
            document.body.style.position = '';
            document.body.style.top = '';
            document.body.style.left = '';
            document.body.style.right = '';
            document.body.style.overflow = '';
            document.body.style.width = '';

            window.scrollTo(0, scrollY);
         };
      }
   }, [showModal]);

   const handleBackdropClick = (e) => {
      if (e.target === e.currentTarget) {
         onCancel();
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

   if (!showModal) return null;

   return (
      <div
         className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-6"
         onClick={handleBackdropClick}
         style={{ touchAction: 'none' }}
      >
         <div
            className="backdrop-blur-2xl bg-white/10 border border-white/20 rounded-3xl p-8 max-w-4xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
         >
            {/* Modal Header */}
            <div className="flex items-center justify-between mb-8">
               <div>
                  <h2 className="text-3xl font-bold text-white mb-2">
                     {editMode ? 'Edit Exam' : 'Create New Exam'}
                  </h2>
                  <p className="text-white/70">Configure your examination details</p>
               </div>
               <button
                  onClick={onCancel}
                  disabled={loadingCreate}
                  className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl p-3 hover:bg-white/15 transition-all duration-300 disabled:opacity-50 cursor-pointer"
               >
                  <X className="w-6 h-6 text-white" />
               </button>
            </div>

            {/* Loading/Error States */}
            {loadingCreate && (
               <div className="backdrop-blur-2xl bg-blue-500/10 border border-blue-400/30 rounded-2xl p-4 mb-6">
                  <div className="flex items-center space-x-3 text-white">
                     <div className="animate-spin w-6 h-6 border-2 border-blue-400 border-t-transparent rounded-full"></div>
                     <span>Creating exam...</span>
                  </div>
               </div>
            )}
            {errorCreate && (
               <div className="backdrop-blur-2xl bg-red-500/10 border border-red-400/30 rounded-2xl p-4 mb-6">
                  <div className="flex items-center space-x-3">
                     <XCircle className="w-6 h-6 text-red-400" />
                     <p className="text-red-300">{errorCreate}</p>
                  </div>
               </div>
            )}

            <form onSubmit={onSubmit} className="space-y-8">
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
                           className="w-full backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/50 focus:outline-none focus:border-purple-400/50 focus:bg-white/15 transition-all"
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
                           className="w-full backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/50 focus:outline-none focus:border-purple-400/50 focus:bg-white/15 transition-all"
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
                        className="w-full backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/50 focus:outline-none focus:border-purple-400/50 focus:bg-white/15 transition-all resize-none"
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
                              <div className="animate-spin w-6 h-6 border-2 border-purple-400 border-t-transparent rounded-full"></div>
                              <span>Loading subjects...</span>
                           </div>
                        ) : errorSubjects ? (
                           <div className="flex items-center space-x-3">
                              <XCircle className="w-5 h-5 text-red-400" />
                              <p className="text-red-300">{errorSubjects}</p>
                           </div>
                        ) : teacherAssignedSubjects.length === 0 ? (
                           <p className="text-white/70">No subjects assigned to you.</p>
                        ) : (
                           <select
                              value={selectedSubjectId}
                              onChange={(e) => {
                                 setSelectedSubjectId(e.target.value);
                                 setSelectedQuestionSetId('');
                              }}
                              required
                              className="w-full backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-400/50 focus:bg-white/15 transition-all"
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
                              <div className="animate-spin w-6 h-6 border-2 border-purple-400 border-t-transparent rounded-full"></div>
                              <span>Loading question sets...</span>
                           </div>
                        ) : errorQuestionSets ? (
                           <div className="flex items-center space-x-3">
                              <XCircle className="w-5 h-5 text-red-400" />
                              <p className="text-red-300">{errorQuestionSets}</p>
                           </div>
                        ) : filteredQuestionSets.length === 0 ? (
                           <div className="text-white/70">
                              <p>No question sets found for the selected subject.</p>
                              <a href="/teacher/dashboard/question-generation" className="text-purple-300 hover:text-purple-200 underline">
                                 Create question sets for this subject first
                              </a>
                           </div>
                        ) : (
                           <select
                              value={selectedQuestionSetId}
                              onChange={(e) => setSelectedQuestionSetId(e.target.value)}
                              required
                              className="w-full backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-400/50 focus:bg-white/15 transition-all"
                           >
                              {filteredQuestionSets.map(qSet => (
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
                        className="w-full md:w-1/2 backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-400/50 focus:bg-white/15 transition-all"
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
                        <div className="animate-spin w-6 h-6 border-2 border-purple-400 border-t-transparent rounded-full"></div>
                        <span>Loading students...</span>
                     </div>
                  ) : errorStudents ? (
                     <div className="flex items-center space-x-3">
                        <XCircle className="w-5 h-5 text-red-400" />
                        <p className="text-red-300">{errorStudents}</p>
                     </div>
                  ) : eligibleStudents.length === 0 ? (
                     <p className="text-white/70">No students are enrolled in the selected subject.</p>
                  ) : (
                     <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-4 max-h-80 overflow-y-auto">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                           {eligibleStudents.map(studentProfile => (
                              <div
                                 key={studentProfile._id}
                                 className={`backdrop-blur-xl border rounded-xl p-4 transition-all duration-300 cursor-pointer hover:scale-105 ${assignedStudentIds.includes(studentProfile._id)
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
                                    <div className={`w-3 h-3 rounded-full ${assignedStudentIds.includes(studentProfile._id)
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
                     onClick={onCancel}
                     disabled={loadingCreate}
                     className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl px-8 py-4 hover:bg-white/15 transition-all duration-300 disabled:opacity-50 cursor-pointer"
                  >
                     <span className="text-white font-semibold">Cancel</span>
                  </button>
                  <button
                     type="submit"
                     disabled={loadingCreate}
                     className="backdrop-blur-xl bg-gradient-to-r from-purple-500/20 to-blue-500/20 border border-purple-400/30 rounded-2xl px-8 py-4 hover:from-purple-500/30 hover:to-blue-500/30 hover:border-white/40 transition-all duration-300 disabled:opacity-50 cursor-pointer"
                  >
                     <div className="flex items-center justify-center space-x-3">
                        {loadingCreate ? (
                           <div className="animate-spin w-5 h-5 border-2 border-white/30 border-t-transparent rounded-full"></div>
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
   );
};

export default CreateExamModal;
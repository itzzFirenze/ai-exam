import React, { useEffect, useState, useRef } from 'react';
import ReactDOM from 'react-dom';
import { useSelector } from 'react-redux';
import DatePicker from 'react-datepicker';
import { PlusCircle, Calendar, Users, BookOpen, FileText, X, XCircle, CheckCircle, ChevronDown, ChevronUp } from 'lucide-react';

const PortalContainer = ({ children }) => {
   return ReactDOM.createPortal(children, document.body);
};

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
   eligibleStudents,
   loading,
   error,
   examStatus = 'draft',
}) => {
   const { loading: loadingSubjects, error: errorSubjects } = useSelector((state) => state.subjectList);
   const { loading: loadingQuestionSets, error: errorQuestionSets } = useSelector((state) => state.questionSetList);
   const { loading: loadingStudents, error: errorStudents } = useSelector((state) => state.studentProfileList);

   const [isSubjectDropdownOpen, setIsSubjectDropdownOpen] = useState(false);
   const [isQuestionSetDropdownOpen, setIsQuestionSetDropdownOpen] = useState(false);

   const modalContentRef = useRef(null);
   const subjectButtonRef = useRef(null);
   const subjectDropdownRef = useRef(null);
   const questionSetButtonRef = useRef(null);
   const questionSetDropdownRef = useRef(null);
   const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0, width: 0 });
   const hasAutoSelectedRef = useRef(false);
   const isFieldDisabled = editMode && examStatus !== 'draft';

   useEffect(() => {
      if (
         eligibleStudents.length > 0 &&
         selectedSubjectId &&
         !loadingStudents &&
         assignedStudentIds.length === 0 &&
         !hasAutoSelectedRef.current
      ) {
         const allStudentIds = eligibleStudents.map(student => student._id);
         setAssignedStudentIds(allStudentIds);
         hasAutoSelectedRef.current = true;
      }
   }, [eligibleStudents, selectedSubjectId, loadingStudents, assignedStudentIds.length, setAssignedStudentIds]);

   useEffect(() => {
      hasAutoSelectedRef.current = false;
   }, [selectedSubjectId]);

   const handleDurationMinutesIncrement = () => {
      const currentValue = parseInt(durationMinutes) || 0;
      setDurationMinutes((currentValue + 1).toString());
   };

   const handleDurationMinutesDecrement = () => {
      const currentValue = parseInt(durationMinutes) || 0;
      if (currentValue > 1) {
         setDurationMinutes((currentValue - 1).toString());
      }
   };

   const handleDurationMinutesInputChange = (e) => {
      const value = e.target.value;
      if (value === '' || (!isNaN(value) && parseInt(value) >= 1)) {
         setDurationMinutes(value);
      }
   };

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

   useEffect(() => {
      const handleClickOutside = (event) => {
         if (isSubjectDropdownOpen && subjectDropdownRef.current && !subjectDropdownRef.current.contains(event.target) && subjectButtonRef.current && !subjectButtonRef.current.contains(event.target)) {
            setIsSubjectDropdownOpen(false);
         }
         if (isQuestionSetDropdownOpen && questionSetDropdownRef.current && !questionSetDropdownRef.current.contains(event.target) && questionSetButtonRef.current && !questionSetButtonRef.current.contains(event.target)) {
            setIsQuestionSetDropdownOpen(false);
         }
      };

      document.addEventListener('mousedown', handleClickOutside);
      return () => {
         document.removeEventListener('mousedown', handleClickOutside);
      };
   }, [isSubjectDropdownOpen, isQuestionSetDropdownOpen]);

   useEffect(() => {
      const modalContent = modalContentRef.current;
      const handleScroll = () => {
         setIsSubjectDropdownOpen(false);
         setIsQuestionSetDropdownOpen(false);
      };

      if (modalContent) {
         modalContent.addEventListener('scroll', handleScroll);
      }
      return () => {
         if (modalContent) {
            modalContent.removeEventListener('scroll', handleScroll);
         }
      };
   }, []);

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

   const getSelectedSubjectName = () => {
      if (!selectedSubjectId || teacherAssignedSubjects.length === 0) return 'Select a subject';
      const selected = teacherAssignedSubjects.find(s => s._id === selectedSubjectId);
      return selected ? `${selected.name} (${selected.code})` : 'Select a subject';
   };

   const getSelectedQuestionSetName = () => {
      if (!selectedQuestionSetId || filteredQuestionSets.length === 0) return 'Select a question set';
      const selected = filteredQuestionSets.find(qs => qs._id === selectedQuestionSetId);
      return selected ? `${selected.name.split(' - ')[0]} (${selected.totalQuestions} Questions)` : 'Select a question set';
   };

   const handleSubjectDropdownToggle = () => {
      if (loading) return;
      if (!isSubjectDropdownOpen && subjectButtonRef.current) {
         const rect = subjectButtonRef.current.getBoundingClientRect();
         setDropdownPosition({ top: rect.bottom + 8, left: rect.left, width: rect.width });
      }
      setIsSubjectDropdownOpen(!isSubjectDropdownOpen);
      setIsQuestionSetDropdownOpen(false);
   };

   const handleQuestionSetDropdownToggle = () => {
      if (loading || !selectedSubjectId || filteredQuestionSets.length === 0) return;
      if (!isQuestionSetDropdownOpen && questionSetButtonRef.current) {
         const rect = questionSetButtonRef.current.getBoundingClientRect();
         setDropdownPosition({ top: rect.bottom + 8, left: rect.left, width: rect.width });
      }
      setIsQuestionSetDropdownOpen(!isQuestionSetDropdownOpen);
      setIsSubjectDropdownOpen(false);
   };

   const handleSubjectSelect = (subjectId) => {
      setSelectedSubjectId(subjectId);
      setSelectedQuestionSetId('');
      setIsSubjectDropdownOpen(false);
      setAssignedStudentIds([]);
   };

   const handleQuestionSetSelect = (questionSetId) => {
      setSelectedQuestionSetId(questionSetId);
      setIsQuestionSetDropdownOpen(false);
   };

   if (!showModal) return null;

   return (
      <PortalContainer>
         <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-6"
            onClick={handleBackdropClick}
            style={{ touchAction: 'none' }}
         >
            <div
               className="backdrop-blur-2xl bg-white/10 border border-white/20 rounded-3xl max-w-4xl w-full max-h-[90vh] flex flex-col"
               onClick={(e) => e.stopPropagation()}
            >
               <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
                  <div>
                     <h2 className="text-2xl font-bold text-white mb-2 items-start flex">
                        {editMode ? 'Edit Exam' : 'Create New Exam'}
                     </h2>
                     <p className="text-white/70">Configure your examination details</p>
                  </div>
                  <button
                     onClick={onCancel}
                     disabled={loading}
                     className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl p-3 hover:bg-white/15 transition-all duration-300 disabled:opacity-50 cursor-pointer"
                  >
                     <X className="w-6 h-6 text-white" />
                  </button>
               </div>

               <div ref={modalContentRef} className="flex-1 overflow-y-auto p-8 pt-0">
                  {loading && (
                     <div className="backdrop-blur-2xl bg-blue-500/10 border border-blue-400/30 rounded-2xl p-4 mb-6 mt-6">
                        <div className="flex items-center space-x-3 text-white">
                           <div className="animate-spin w-6 h-6 border-2 border-blue-400 border-t-transparent rounded-full"></div>
                           <span>{editMode ? 'Updating exam...' : 'Creating exam...'}</span>
                        </div>
                     </div>
                  )}
                  {error && (
                     <div className="backdrop-blur-2xl bg-red-500/10 border border-red-400/30 rounded-2xl p-4 mb-6 mt-6">
                        <div className="flex items-center space-x-3">
                           <XCircle className="w-6 h-6 text-red-400" />
                           <p className="text-red-300">{error}</p>
                        </div>
                     </div>
                  )}

                  <form onSubmit={onSubmit} className="space-y-8 mt-6">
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
                                 className="w-full backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/50 focus:outline-none focus:border-purple-400/50 focus:bg-white/15 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                 placeholder="Enter exam title"
                                 disabled={isFieldDisabled}
                              />
                           </div>
                           <div>
                              <label className="block text-white font-medium mb-2">Duration (Minutes) *</label>
                              <div className="relative">
                                 <input
                                    type="text"
                                    value={durationMinutes}
                                    onChange={handleDurationMinutesInputChange}
                                    required
                                    className="w-full backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl px-4 py-3 pr-12 text-white placeholder-white/50 focus:outline-none focus:border-purple-400/50 focus:bg-white/15 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                    placeholder="e.g., 60"
                                    disabled={isFieldDisabled}
                                 />
                                 <div className="absolute right-2 top-1/2 transform -translate-y-1/2 flex flex-col">
                                    <button
                                       type="button"
                                       onClick={handleDurationMinutesIncrement}
                                       className="px-1 py-0.5 hover:bg-white/10 rounded transition-all duration-200 cursor-pointer"
                                    >
                                       <ChevronUp className="w-4 h-4 text-white/70 hover:text-white" />
                                    </button>
                                    <button
                                       type="button"
                                       onClick={handleDurationMinutesDecrement}
                                       className="px-1 py-0.5 hover:bg-white/10 rounded transition-all duration-200 cursor-pointer"
                                    >
                                       <ChevronDown className="w-4 h-4 text-white/70 hover:text-white" />
                                    </button>
                                 </div>
                              </div>
                           </div>
                        </div>
                        <div className="mt-6">
                           <label className="block text-white font-medium mb-2">Description</label>
                           <textarea
                              value={description}
                              onChange={(e) => setDescription(e.target.value)}
                              rows="3"
                              className="w-full backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/50 focus:outline-none focus:border-purple-400/50 focus:bg-white/15 transition-all resize-none disabled:opacity-50 disabled:cursor-not-allowed"
                              placeholder="Optional exam description"
                              disabled={isFieldDisabled}
                           />
                        </div>
                     </div>

                     <div
                        className={`relative backdrop-blur-2xl bg-white/5 border border-white/10 rounded-2xl p-6`}
                        onClick={(e) => e.stopPropagation()}
                     >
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
                                 <div className="relative w-full">
                                    <button
                                       ref={subjectButtonRef}
                                       type="button"
                                       onClick={handleSubjectDropdownToggle}
                                       disabled={loading || isFieldDisabled}
                                       className="w-full h-auto pl-4 pr-10 py-3 text-left backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl text-white focus:outline-none focus:border-purple-400/50 focus:bg-white/15 transition-all appearance-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                       {getSelectedSubjectName()}
                                    </button>
                                    <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
                                       <svg
                                          className={`w-5 h-5 text-white/60 transition-transform duration-200 ${isSubjectDropdownOpen ? 'rotate-180' : 'rotate-0'}`}
                                          fill="none"
                                          stroke="currentColor"
                                          viewBox="0 0 24 24"
                                       >
                                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                       </svg>
                                    </div>
                                 </div>
                              )}
                           </div>
                           <div>
                              <label className="block text-white font-medium mb-2">Question Set *</label>
                              {loadingQuestionSets ? (
                                 <div className="flex items-center space-x-3 text-white/70">
                                    <div className="animate-spin w-6 h-6 border-2 border-purple-400 border-t-transparent rounded-full"></div>
                                    <span>Loading...</span>
                                 </div>
                              ) : errorQuestionSets ? (
                                 <div className="flex items-center space-x-3">
                                    <XCircle className="w-5 h-5 text-red-400" />
                                    <p className="text-red-300">{errorQuestionSets}</p>
                                 </div>
                              ) : !selectedSubjectId ? (
                                 <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white/50 h-[46px] flex items-center">Please select a subject first.</div>
                              ) : filteredQuestionSets.length === 0 ? (
                                 <div className="text-white/70">
                                    <p>No question sets for this subject.</p>
                                    <a href="/teacher/dashboard/question-generation" className="text-purple-300 hover:text-purple-200 underline">
                                       Create one first
                                    </a>
                                 </div>
                              ) : (
                                 <div className="relative w-full">
                                    <button
                                       ref={questionSetButtonRef}
                                       type="button"
                                       onClick={handleQuestionSetDropdownToggle}
                                       disabled={loading || isFieldDisabled}
                                       className="w-full h-auto pl-4 pr-10 py-3 text-left backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl text-white focus:outline-none focus:border-purple-400/50 focus:bg-white/15 transition-all appearance-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                       {getSelectedQuestionSetName()}
                                    </button>
                                    <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
                                       <svg
                                          className={`w-5 h-5 text-white/60 transition-transform duration-200 ${isQuestionSetDropdownOpen ? 'rotate-180' : 'rotate-0'}`}
                                          fill="none"
                                          stroke="currentColor"
                                          viewBox="0 0 24 24"
                                       >
                                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                       </svg>
                                    </div>
                                 </div>
                              )}
                           </div>
                        </div>
                     </div>

                     <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-2xl p-6 ">
                        <h3 className="text-xl font-semibold text-white mb-6 flex items-center space-x-2">
                           <Calendar className="w-5 h-5" />
                           <span>Schedule</span>
                        </h3>
                        <div>
                           <label className="block text-white font-medium mb-2">Scheduled Date/Time *</label>
                           <DatePicker
                              selected={scheduledDate ? new Date(scheduledDate) : null}
                              onChange={(date) => setScheduledDate(date)}
                              showTimeSelect
                              minDate={new Date()}
                              minTime={new Date().toDateString() === (scheduledDate ? new Date(scheduledDate) : new Date()).toDateString() ? new Date() : new Date().setHours(0, 0, 0, 0)}
                              maxTime={new Date().setHours(23, 59, 59, 999)}
                              timeIntervals={15}
                              dateFormat="MMMM d, yyyy h:mm aa"
                              required
                              placeholderText="Select date and time"
                              popperContainer={PortalContainer}
                              popperClassName="glass-datepicker-popper"
                              className="w-full md:w-auto backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/50 focus:outline-none focus:border-purple-400/50 focus:bg-white/15 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                              disabled={isFieldDisabled}
                           />
                        </div>
                     </div>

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

                     <div className="flex flex-col sm:flex-row justify-end space-y-4 sm:space-y-0 sm:space-x-4 pt-6 border-t border-white/10">
                        <button
                           type="button"
                           onClick={onCancel}
                           disabled={loading}
                           className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl px-8 py-4 hover:bg-white/15 transition-all duration-300 disabled:opacity-50 cursor-pointer"
                        >
                           <span className="text-white font-semibold">Cancel</span>
                        </button>
                        <button
                           type="submit"
                           disabled={loading}
                           className="backdrop-blur-xl bg-gradient-to-r from-purple-500/20 to-blue-500/20 border border-purple-400/30 rounded-2xl px-8 py-4 hover:from-purple-500/30 hover:to-blue-500/30 hover:border-white/40 transition-all duration-300 disabled:opacity-50 cursor-pointer"
                        >
                           <div className="flex items-center justify-center space-x-3">
                              {loading ? (
                                 <div className="animate-spin w-5 h-5 border-2 border-white/30 border-t-transparent rounded-full"></div>
                              ) : (
                                 <PlusCircle className="w-5 h-5 text-white" />
                              )}
                              <span className="text-white font-semibold">
                                 {loading
                                    ? (editMode ? 'Updating...' : 'Creating...')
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
         </div>

         {isSubjectDropdownOpen && (
            <div ref={subjectDropdownRef} className="fixed z-[60]" style={{ top: dropdownPosition.top, left: dropdownPosition.left, width: dropdownPosition.width }}>
               <div className="bg-white/20 backdrop-blur-xl border border-white/30 rounded-2xl p-2 shadow-2xl max-h-60 overflow-y-auto">
                  {teacherAssignedSubjects.map(subject => (
                     <div key={subject._id} onClick={() => handleSubjectSelect(subject._id)} className="p-3 text-white rounded-xl cursor-pointer hover:bg-white/20 transition-all duration-200 flex items-center justify-between">
                        <span>{subject.name} ({subject.code})</span>
                        {selectedSubjectId === subject._id && <CheckCircle className="w-4 h-4 text-green-400" />}
                     </div>
                  ))}
               </div>
            </div>
         )}

         {isQuestionSetDropdownOpen && (
            <div ref={questionSetDropdownRef} className="fixed z-[60]" style={{ top: dropdownPosition.top, left: dropdownPosition.left, width: dropdownPosition.width }}>
               <div className="bg-white/20 backdrop-blur-xl border border-white/30 rounded-2xl p-2 shadow-2xl max-h-60 overflow-y-auto">
                  {filteredQuestionSets.map(qSet => (
                     <div key={qSet._id} onClick={() => handleQuestionSetSelect(qSet._id)} className="p-3 text-white rounded-xl cursor-pointer hover:bg-white/20 transition-all duration-200 flex items-center justify-between">
                        <span>{qSet.name.split(' - ')[0]} ({qSet.totalQuestions} Qs)</span>
                        {selectedQuestionSetId === qSet._id && <CheckCircle className="w-4 h-4 text-green-400" />}
                     </div>
                  ))}
               </div>
            </div>
         )}

      </PortalContainer>
   );
};

export default CreateExamModal;
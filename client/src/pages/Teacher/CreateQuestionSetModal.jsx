import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
   Brain,
   Upload,
   FileText,
   XCircle,
   CheckCircle,
   X,
   BookOpen,
   ChevronDown,
   ChevronUp,
} from 'lucide-react';
import { generateQuestions } from '../../redux/actions/questionActions';
import { QUESTION_GENERATE_RESET } from '../../redux/constants/questionConstants';

const CreateQuestionSetModal = ({ isOpen, onClose, subjects, userInfo }) => {
   const [moduleName, setModuleName] = useState('');
   const [numberOfQuestions, setNumberOfQuestions] = useState(3);
   const [pdfFile, setPdfFile] = useState(null);
   const [selectedSubjectId, setSelectedSubjectId] = useState('');
   const [message, setMessage] = useState(null);
   const [isSubjectDropdownOpen, setIsSubjectDropdownOpen] = useState(false);
   const [dropdownPosition, setDropdownPosition] = useState('down');

   const dispatch = useDispatch();

   const subjectList = useSelector((state) => state.subjectList);
   const { loading: loadingSubjects, error: errorSubjects } = subjectList;

   const questionGenerate = useSelector((state) => state.questionGenerate);
   const { loading: loadingGenerate, error: errorGenerate, success: successGenerate, questionSet: generatedQuestionSet } = questionGenerate;

   const handleNumberOfQuestionsIncrement = () => {
      const currentValue = parseInt(numberOfQuestions) || 0;
      if (currentValue < 10) {
         setNumberOfQuestions(currentValue + 1);
      }
   };

   const handleNumberOfQuestionsDecrement = () => {
      const currentValue = parseInt(numberOfQuestions) || 0;
      if (currentValue > 1) {
         setNumberOfQuestions(currentValue - 1);
      }
   };

   const handleNumberOfQuestionsInputChange = (e) => {
      const value = e.target.value;
      // Allow empty string or valid numbers between 1-10
      if (value === '' || (!isNaN(value) && parseInt(value) >= 1 && parseInt(value) <= 10)) {
         setNumberOfQuestions(value === '' ? '' : parseInt(value));
      }
   };

   // Prevent body scroll when modal is open
   useEffect(() => {
      if (isOpen) {
         const originalStyle = window.getComputedStyle(document.body).overflow;
         document.body.style.overflow = 'hidden';

         return () => {
            document.body.style.overflow = originalStyle;
         };
      }
   }, [isOpen]);

   const teacherAssignedSubjects = useMemo(() => {
      return subjects?.filter(subject =>
         subject.assignedTeachers.some(teacher => teacher._id === userInfo?.profile?._id)
      ) || [];
   }, [subjects, userInfo?.profile?._id]);

   const resetForm = useCallback(() => {
      setModuleName('');
      setNumberOfQuestions(3);
      setPdfFile(null);
      setMessage(null);
      setIsSubjectDropdownOpen(false);
      if (teacherAssignedSubjects.length > 0) {
         setSelectedSubjectId(teacherAssignedSubjects[0]._id);
      }
   }, [teacherAssignedSubjects]);

   useEffect(() => {
      if (teacherAssignedSubjects.length > 0 && !selectedSubjectId) {
         setSelectedSubjectId(teacherAssignedSubjects[0]._id);
      }
   }, [teacherAssignedSubjects, selectedSubjectId]);

   useEffect(() => {
      if (successGenerate) {
         setMessage({
            type: 'success',
            text: `Successfully generated ${generatedQuestionSet?.totalQuestions} questions!`
         });
         setTimeout(() => {
            resetForm();
            onClose();
            dispatch({ type: QUESTION_GENERATE_RESET });
         }, 2000);
      }
      if (errorGenerate) {
         setMessage({ type: 'error', text: `Error generating questions: ${errorGenerate}` });
      }
   }, [dispatch, successGenerate, errorGenerate, generatedQuestionSet, onClose, resetForm]);

   useEffect(() => {
      if (message) {
         const timer = setTimeout(() => setMessage(null), 5000);
         return () => clearTimeout(timer);
      }
   }, [message]);

   const handleClose = () => {
      resetForm();
      onClose();
   };

   const handleRemovePdf = () => {
      setPdfFile(null);
   };

   const getSelectedSubjectName = () => {
      const selectedSubject = teacherAssignedSubjects.find(subject => subject._id === selectedSubjectId);
      return selectedSubject ? `${selectedSubject.name} (${selectedSubject.code})` : 'Select a subject';
   };

   const handleSubjectSelect = (subject) => {
      setSelectedSubjectId(subject._id);
      setIsSubjectDropdownOpen(false);
   };

   const handleDropdownToggle = (e) => {
      if (!isSubjectDropdownOpen) {
         const button = e.currentTarget;
         const rect = button.getBoundingClientRect();
         const viewportHeight = window.innerHeight;
         const spaceBelow = viewportHeight - rect.bottom;
         const spaceAbove = rect.top;

         const estimatedDropdownHeight = Math.min(teacherAssignedSubjects.length * 70, 300) + 20;

         if (spaceBelow < estimatedDropdownHeight && spaceAbove > estimatedDropdownHeight) {
            setDropdownPosition('up');
         } else {
            setDropdownPosition('down');
         }
      }
      setIsSubjectDropdownOpen(!isSubjectDropdownOpen);
   };

   const submitGenerateHandler = async (e) => {
      e.preventDefault();
      if (!selectedSubjectId || !moduleName || !numberOfQuestions || !pdfFile) {
         setMessage({ type: 'error', text: 'Please fill all fields and select a PDF file.' });
         return;
      }
      setMessage(null);
      dispatch(generateQuestions(selectedSubjectId, moduleName, numberOfQuestions, pdfFile));
   };

   if (!isOpen) return null;

   return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-hidden">
         <div className="backdrop-blur-2xl bg-white/10 border border-white/20 rounded-3xl p-8 max-w-5xl w-full mx-4 relative max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-center w-16 h-16 mx-auto mb-6 rounded-full bg-purple-500/20 border border-purple-400/30">
               <Brain className="w-8 h-8 text-purple-400" />
            </div>
            <h3 className="text-2xl font-bold text-white text-center mb-8">
               Create New Question Set
            </h3>

            {loadingGenerate && (
               <div className="backdrop-blur-2xl bg-blue-500/10 border border-blue-400/30 rounded-2xl p-6 mb-6">
                  <div className="flex items-center space-x-3">
                     <div className="animate-spin w-6 h-6 border-2 border-blue-400 border-t-transparent rounded-full"></div>
                     <p className="text-blue-300 font-medium">Generating questions from PDF (this may take a minute)...</p>
                  </div>
               </div>
            )}

            {message && (
               <div className={`backdrop-blur-2xl ${message.type === 'error' ? 'bg-red-500/10 border-red-400/30' : 'bg-green-500/10 border-green-400/30'} border rounded-2xl p-6 mb-6`}>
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

            <form onSubmit={submitGenerateHandler} className="space-y-6">
               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Subject Selection */}
                  <div>
                     <label className="block text-white/80 text-sm font-medium mb-2">Subject</label>
                     {loadingSubjects ? (
                        <div className="w-full px-4 py-3 backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl text-white/70">
                           Loading subjects...
                        </div>
                     ) : errorSubjects ? (
                        <div className="w-full px-4 py-3 backdrop-blur-xl bg-red-500/10 border border-red-400/30 rounded-xl text-red-300">
                           {errorSubjects}
                        </div>
                     ) : teacherAssignedSubjects.length === 0 ? (
                        <div className="w-full px-4 py-3 backdrop-blur-xl bg-yellow-500/10 border border-yellow-400/30 rounded-xl text-yellow-300">
                           No subjects assigned to you. Please ask Admin to assign subjects.
                        </div>
                     ) : (
                        <div className="relative">
                           <button
                              type="button"
                              onClick={handleDropdownToggle}
                              onBlur={() => {
                                 setTimeout(() => setIsSubjectDropdownOpen(false), 150);
                              }}
                              disabled={loadingGenerate}
                              className="w-full px-4 py-3 backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl text-white focus:outline-none focus:border-purple-400/50 focus:bg-white/15 transition-all text-left flex items-center justify-between cursor-pointer disabled:opacity-50"
                           >
                              <span className={selectedSubjectId ? "text-white" : "text-white/50"}>
                                 {getSelectedSubjectName()}
                              </span>
                              <ChevronDown className={`w-5 h-5 text-white/50 transform transition-transform duration-200 ${isSubjectDropdownOpen ? 'rotate-180' : 'rotate-0'
                                 }`} />
                           </button>
                           {/* Subject Dropdown */}
                           {isSubjectDropdownOpen && !loadingGenerate && (
                              <div className={`absolute z-[9999] w-full backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl shadow-2xl max-h-72 overflow-y-auto ${dropdownPosition === 'up'
                                 ? 'bottom-full mb-1'
                                 : 'top-full mt-1'
                                 }`}>
                                 <div className="py-2">
                                    {teacherAssignedSubjects.map((subject) => (
                                       <button
                                          key={subject._id}
                                          type="button"
                                          onMouseDown={() => handleSubjectSelect(subject)}
                                          className="cursor-pointer w-full px-4 py-3 text-left hover:bg-white/10 transition-colors focus:outline-none focus:bg-white/10 border-b border-white/5 last:border-b-0"
                                       >
                                          <p className="text-white font-medium flex items-center justify-between">
                                             <span>{subject.name} ({subject.code})</span>
                                             {selectedSubjectId === subject._id && (
                                                <CheckCircle className="w-4 h-4 text-green-400" />
                                             )}
                                          </p>
                                       </button>
                                    ))}
                                 </div>
                              </div>
                           )}
                        </div>
                     )}
                  </div>

                  {/* Module Name */}
                  <div>
                     <label className="block text-white/80 text-sm font-medium mb-2">Module Name</label>
                     <input
                        type="text"
                        value={moduleName}
                        onChange={(e) => setModuleName(e.target.value)}
                        required
                        disabled={loadingGenerate}
                        placeholder="Enter module name"
                        className="w-full px-4 py-3 backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:border-purple-400/50 focus:bg-white/15 transition-all disabled:opacity-50"
                     />
                  </div>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Number of Questions */}
                  <div>
                     <label className="block text-white/80 text-sm font-medium mb-2">Number of Questions</label>
                     <div className="relative">
                        <input
                           type="text"
                           value={numberOfQuestions}
                           onChange={handleNumberOfQuestionsInputChange}
                           required
                           disabled={loadingGenerate}
                           className="w-full px-4 py-3 pr-12 backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl text-white focus:outline-none focus:border-purple-400/50 focus:bg-white/15 transition-all disabled:opacity-50"
                           placeholder="1-10"
                        />
                        <div className="absolute right-2 top-1/2 transform -translate-y-1/2 flex flex-col">
                           <button
                              type="button"
                              onClick={handleNumberOfQuestionsIncrement}
                              disabled={loadingGenerate}
                              className="px-1 py-0.5 hover:bg-white/10 rounded transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                           >
                              <ChevronUp className="w-4 h-4 text-white/70 hover:text-white" />
                           </button>
                           <button
                              type="button"
                              onClick={handleNumberOfQuestionsDecrement}
                              disabled={loadingGenerate}
                              className="px-1 py-0.5 hover:bg-white/10 rounded transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                           >
                              <ChevronDown className="w-4 h-4 text-white/70 hover:text-white" />
                           </button>
                        </div>
                     </div>
                  </div>

                  {/* PDF Upload */}
                  <div>
                     <label className="block text-white/80 text-sm font-medium mb-2">Upload PDF Notes</label>
                     <div className="relative">
                        <input
                           type="file"
                           accept="application/pdf"
                           onChange={(e) => setPdfFile(e.target.files[0])}
                           required
                           disabled={loadingGenerate}
                           className="w-full h-[50px] px-4 py-3 backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl text-white file:mr-4 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-medium file:bg-purple-500/20 file:text-purple-300 hover:file:bg-purple-500/30 transition-all disabled:opacity-50 cursor-pointer"
                        />
                        <Upload className="absolute right-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-white/50 pointer-events-none" />
                     </div>
                  </div>
               </div>

               {/* PDF File Display */}
               {pdfFile && (
                  <div className="backdrop-blur-xl bg-green-500/10 border border-green-400/30 rounded-xl p-4">
                     <div className="flex items-center justify-between">
                        <div className="flex items-center text-green-300">
                           <FileText className="w-5 h-5 mr-3" />
                           <div>
                              <p className="font-medium">PDF File Selected</p>
                              <p className="text-sm text-green-200 truncate">{pdfFile.name}</p>
                           </div>
                        </div>
                        <button
                           type="button"
                           onClick={handleRemovePdf}
                           disabled={loadingGenerate}
                           className="ml-4 p-2 hover:bg-red-500/20 rounded-lg transition-all duration-200 disabled:opacity-50 cursor-pointer"
                           title="Remove PDF"
                        >
                           <X className="w-5 h-5 text-red-400" />
                        </button>
                     </div>
                  </div>
               )}

               <div className="flex space-x-4 pt-4">
                  <button
                     type="button"
                     onClick={handleClose}
                     disabled={loadingGenerate}
                     className="flex-1 backdrop-blur-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white px-6 py-3 rounded-xl font-medium transition-all duration-300 disabled:opacity-50 cursor-pointer"
                  >
                     Cancel
                  </button>
                  <button
                     type="submit"
                     disabled={loadingGenerate || teacherAssignedSubjects.length === 0}
                     className="flex-1 backdrop-blur-xl bg-purple-500/20 hover:bg-purple-500/30 border border-purple-400/30 text-purple-300 px-6 py-3 rounded-xl font-medium transition-all duration-300 disabled:opacity-50 cursor-pointer"
                  >
                     {loadingGenerate ? (
                        <span className="flex items-center justify-center space-x-2">
                           <div className="animate-spin w-5 h-5 border-2 border-purple-300 border-t-transparent rounded-full"></div>
                           <span>Generating...</span>
                        </span>
                     ) : (
                        <span className="flex items-center justify-center space-x-2">
                           <Brain className="w-5 h-5" />
                           <span>Generate Questions</span>
                        </span>
                     )}
                  </button>
               </div>
            </form>
         </div>
      </div>
   );
};

export default CreateQuestionSetModal;
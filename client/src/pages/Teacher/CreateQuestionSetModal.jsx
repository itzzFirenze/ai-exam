import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Brain, Upload, FileText, XCircle, CheckCircle, X, ChevronDown, ChevronUp, Lightbulb, RefreshCw } from 'lucide-react';
import { generateQuestions } from '../../redux/actions/questionActions';
import { QUESTION_GENERATE_RESET } from '../../redux/constants/questionConstants';
import QuestionGenerateLoader from '../../components/QuestionGenerateLoader';

const CreateQuestionSetModal = ({ isOpen, onClose, subjects, userInfo }) => {
   const [moduleName, setModuleName] = useState('');
   const [numberOfQuestions, setNumberOfQuestions] = useState(3);
   const [pdfFile, setPdfFile] = useState(null);
   const [selectedSubjectId, setSelectedSubjectId] = useState('');
   const [message, setMessage] = useState(null);
   const [isSubjectDropdownOpen, setIsSubjectDropdownOpen] = useState(false);
   const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0, width: 0, direction: 'down' });
   const [currentFunFact, setCurrentFunFact] = useState('');
   const [factError, setFactError] = useState(false);

   const dropdownRef = useRef(null);
   const buttonRef = useRef(null);

   const dispatch = useDispatch();

   const subjectList = useSelector((state) => state.subjectList);
   const { loading: loadingSubjects, error: errorSubjects } = subjectList;

   const questionGenerate = useSelector((state) => state.questionGenerate);
   const { loading: loadingGenerate, error: errorGenerate, success: successGenerate, questionSet: generatedQuestionSet } = questionGenerate;

   useEffect(() => {
      const handleClickOutside = (event) => {
         if (dropdownRef.current && !dropdownRef.current.contains(event.target) &&
            buttonRef.current && !buttonRef.current.contains(event.target)) {
            setIsSubjectDropdownOpen(false);
         }
      };

      if (isSubjectDropdownOpen) {
         document.addEventListener('mousedown', handleClickOutside);
         return () => {
            document.removeEventListener('mousedown', handleClickOutside);
         };
      }
   }, [isSubjectDropdownOpen]);

   const fetchRandomFact = async () => {
      try {
         const response = await fetch('https://uselessfacts.jsph.pl/api/v2/facts/random?language=en');

         if (!response.ok) {
            throw new Error('Failed to fetch fact');
         }

         const data = await response.json();
         return data.text || 'Did you know facts make learning more interesting?';
      } catch (error) {
         console.error('Error fetching fact:', error);
         setFactError(true);
         const fallbackFacts = [
            "Learning new facts can help improve memory and cognitive function.",
            "The human brain can process visual information in as little as 13 milliseconds.",
            "Reading regularly can increase your lifespan by up to 2 years.",
            "The act of learning creates new neural pathways in your brain.",
            "Curiosity has been linked to higher levels of life satisfaction."
         ];
         return fallbackFacts[Math.floor(Math.random() * fallbackFacts.length)];
      }
   };

   useEffect(() => {
      let funFactInterval;

      if (loadingGenerate) {
         fetchRandomFact().then(fact => {
            setCurrentFunFact(fact);
            setFactError(false);
         });

         funFactInterval = setInterval(async () => {
            const newFact = await fetchRandomFact();
            setCurrentFunFact(newFact);
         }, 8000);
      }

      return () => {
         if (funFactInterval) {
            clearInterval(funFactInterval);
         }
      };
   }, [loadingGenerate]);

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
      if (value === '' || (!isNaN(value) && parseInt(value) >= 1 && parseInt(value) <= 30)) {
         setNumberOfQuestions(value === '' ? '' : parseInt(value));
      }
   };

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
      setCurrentFunFact('');
      setFactError(false);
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

   const handleDropdownToggle = () => {
      if (!isSubjectDropdownOpen && buttonRef.current) {
         const rect = buttonRef.current.getBoundingClientRect();
         const viewportHeight = window.innerHeight;
         const spaceBelow = viewportHeight - rect.bottom;
         const spaceAbove = rect.top;
         const estimatedDropdownHeight = Math.min(teacherAssignedSubjects.length * 70, 300) + 20;

         const direction = (spaceBelow < estimatedDropdownHeight && spaceAbove > estimatedDropdownHeight) ? 'up' : 'down';

         setDropdownPosition({
            top: direction === 'up' ? rect.top - estimatedDropdownHeight : rect.bottom + 4,
            left: rect.left,
            width: rect.width,
            direction
         });
      }
      setIsSubjectDropdownOpen(!isSubjectDropdownOpen);
   };

   const handleRefreshFact = async () => {
      if (loadingGenerate) {
         const newFact = await fetchRandomFact();
         setCurrentFunFact(newFact);
      }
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
      <>
         <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-2 sm:p-4 overflow-hidden">
            <div className="backdrop-blur-2xl bg-white/10 border border-white/20 rounded-2xl sm:rounded-3xl p-4 sm:p-8 max-w-5xl w-full mx-2 sm:mx-4 relative max-h-[95vh] sm:max-h-[90vh] overflow-y-auto">
               <div className="flex items-center justify-center w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-4 sm:mb-6 rounded-full bg-purple-500/20 border border-purple-400/30">
                  <Brain className="w-6 h-6 sm:w-8 sm:h-8 text-purple-400" />
               </div>
               <h3 className="text-xl sm:text-2xl font-bold text-white text-center mb-6 sm:mb-8">
                  Create New Question Set
               </h3>

               {loadingGenerate && (
                  <div className="backdrop-blur-2xl bg-blue-500/10 border border-blue-400/30 rounded-xl sm:rounded-2xl p-4 sm:p-6 mb-4 sm:mb-6">
                     <div className="flex flex-col items-center space-y-3 sm:space-y-4">
                        <QuestionGenerateLoader />
                        <p className="text-blue-300 font-medium text-center text-sm sm:text-base">
                           AI is analyzing your PDF and generating questions...
                           <br />
                           <span className="text-xs sm:text-sm text-blue-200">This may take a minute</span>
                        </p>

                        {/* Fun Fact Section - Mobile Optimized */}
                        <div className="mt-4 sm:mt-6 p-3 sm:p-4 backdrop-blur-xl bg-gradient-to-r from-purple-500/20 to-blue-500/20 border border-purple-400/30 rounded-xl w-full">
                           <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center space-x-2">
                                 <Lightbulb className="w-4 h-4 sm:w-5 sm:h-5 text-yellow-400 animate-pulse" />
                                 <span className="text-purple-300 font-semibold text-xs sm:text-sm">Did you know?</span>
                              </div>
                              <button
                                 onClick={handleRefreshFact}
                                 className="p-1 hover:bg-white/10 rounded-full transition-all duration-200 min-w-[24px] min-h-[24px] flex items-center justify-center"
                                 title="Get new fact"
                              >
                                 <RefreshCw className="w-3 h-3 sm:w-4 sm:h-4 text-purple-300 hover:text-white" />
                              </button>
                           </div>
                           <p className="text-white/90 text-xs sm:text-sm leading-relaxed animate-fade-in">
                              {currentFunFact || 'Loading an interesting fact...'}
                           </p>
                           {factError && (
                              <p className="text-yellow-300 text-xs mt-2 opacity-75">
                                 Using offline facts (internet connection may be limited)
                              </p>
                           )}
                        </div>
                     </div>
                  </div>
               )}

               {message && (
                  <div className={`backdrop-blur-2xl ${message.type === 'error' ? 'bg-red-500/10 border-red-400/30' : 'bg-green-500/10 border-green-400/30'} border rounded-xl sm:rounded-2xl p-4 sm:p-6 mb-4 sm:mb-6`}>
                     <div className="flex items-start space-x-3">
                        {message.type === 'error' ?
                           <XCircle className="w-5 h-5 sm:w-6 sm:h-6 text-red-400 mt-0.5" /> :
                           <CheckCircle className="w-5 h-5 sm:w-6 sm:h-6 text-green-400 mt-0.5" />
                        }
                        <div className="flex-1">
                           <p className={`${message.type === 'error' ? 'text-red-300' : 'text-green-300'} font-semibold text-sm sm:text-base`}>
                              {message.type === 'error' ? 'Error' : 'Success'}
                           </p>
                           <p className={`${message.type === 'error' ? 'text-red-200' : 'text-green-200'} text-xs sm:text-sm`}>
                              {message.text}
                           </p>
                        </div>
                     </div>
                  </div>
               )}

               <form onSubmit={submitGenerateHandler} className="space-y-4 sm:space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                     {/* Subject Selection */}
                     <div>
                        <label className="block text-white/80 text-sm font-medium mb-2">Subject</label>
                        {loadingSubjects ? (
                           <div className="w-full px-3 sm:px-4 py-3 backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl text-white/70 text-sm sm:text-base">
                              Loading subjects...
                           </div>
                        ) : errorSubjects ? (
                           <div className="w-full px-3 sm:px-4 py-3 backdrop-blur-xl bg-red-500/10 border border-red-400/30 rounded-xl text-red-300 text-sm">
                              {errorSubjects}
                           </div>
                        ) : teacherAssignedSubjects.length === 0 ? (
                           <div className="w-full px-3 sm:px-4 py-3 backdrop-blur-xl bg-yellow-500/10 border border-yellow-400/30 rounded-xl text-yellow-300 text-sm">
                              No subjects assigned to you. Please ask Admin to assign subjects.
                           </div>
                        ) : (
                           <div className="relative">
                              <button
                                 ref={buttonRef}
                                 type="button"
                                 onClick={handleDropdownToggle}
                                 disabled={loadingGenerate}
                                 className="w-full px-3 sm:px-4 py-3 backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl text-white focus:outline-none focus:border-purple-400/50 focus:bg-white/15 transition-all text-left flex items-center justify-between cursor-pointer disabled:opacity-50 text-sm sm:text-base"
                              >
                                 <span className={`${selectedSubjectId ? "text-white" : "text-white/50"} truncate pr-2`}>
                                    {getSelectedSubjectName()}
                                 </span>
                                 <ChevronDown className={`w-4 h-4 sm:w-5 sm:h-5 text-white/50 transform transition-transform duration-200 flex-shrink-0 ${isSubjectDropdownOpen ? 'rotate-180' : 'rotate-0'
                                    }`} />
                              </button>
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
                           className="w-full px-3 sm:px-4 py-3 backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:border-purple-400/50 focus:bg-white/15 transition-all disabled:opacity-50 text-sm sm:text-base"
                        />
                     </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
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
                              className="w-full px-3 sm:px-4 py-3 pr-10 sm:pr-12 backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl text-white focus:outline-none focus:border-purple-400/50 focus:bg-white/15 transition-all disabled:opacity-50 text-sm sm:text-base"
                              placeholder="1-30"
                           />
                           <div className="absolute right-2 top-1/2 transform -translate-y-1/2 flex flex-col">
                              <button
                                 type="button"
                                 onClick={handleNumberOfQuestionsIncrement}
                                 disabled={loadingGenerate}
                                 className="px-1 py-0.5 hover:bg-white/10 rounded transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                              >
                                 <ChevronUp className="w-3 h-3 sm:w-4 sm:h-4 text-white/70 hover:text-white" />
                              </button>
                              <button
                                 type="button"
                                 onClick={handleNumberOfQuestionsDecrement}
                                 disabled={loadingGenerate}
                                 className="px-1 py-0.5 hover:bg-white/10 rounded transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                              >
                                 <ChevronDown className="w-3 h-3 sm:w-4 sm:h-4 text-white/70 hover:text-white" />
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
                              className="w-full h-[50px] px-3 sm:px-4 py-3 backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl text-white file:mr-2 sm:file:mr-4 file:py-1 file:px-2 sm:file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-medium file:bg-purple-500/20 file:text-purple-300 hover:file:bg-purple-500/30 transition-all disabled:opacity-50 cursor-pointer text-xs sm:text-sm"
                           />
                           <Upload className="absolute right-3 sm:right-4 top-1/2 transform -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-white/50 pointer-events-none" />
                        </div>
                     </div>
                  </div>

                  {/* PDF File Display */}
                  {pdfFile && (
                     <div className="backdrop-blur-xl bg-green-500/10 border border-green-400/30 rounded-xl p-3 sm:p-4">
                        <div className="flex items-center justify-between">
                           <div className="flex items-center text-green-300 flex-1 min-w-0">
                              <FileText className="w-4 h-4 sm:w-5 sm:h-5 mr-2 sm:mr-3 flex-shrink-0" />
                              <div className="min-w-0 flex-1">
                                 <p className="font-medium text-sm sm:text-base">PDF File Selected</p>
                                 <p className="text-xs sm:text-sm text-green-200 truncate">{pdfFile.name}</p>
                              </div>
                           </div>
                           <button
                              type="button"
                              onClick={handleRemovePdf}
                              disabled={loadingGenerate}
                              className="ml-2 sm:ml-4 p-1.5 sm:p-2 hover:bg-red-500/20 rounded-lg transition-all duration-200 disabled:opacity-50 cursor-pointer flex-shrink-0"
                              title="Remove PDF"
                           >
                              <X className="w-4 h-4 sm:w-5 sm:h-5 text-red-400" />
                           </button>
                        </div>
                     </div>
                  )}

                  <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-4 pt-4">
                     <button
                        type="button"
                        onClick={handleClose}
                        disabled={loadingGenerate}
                        className="flex-1 backdrop-blur-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white px-4 sm:px-6 py-3 rounded-xl font-medium transition-all duration-300 disabled:opacity-50 cursor-pointer text-sm sm:text-base"
                     >
                        Cancel
                     </button>
                     <button
                        type="submit"
                        disabled={loadingGenerate || teacherAssignedSubjects.length === 0}
                        className="flex-1 backdrop-blur-xl bg-purple-500/20 hover:bg-purple-500/30 border border-purple-400/30 text-purple-300 px-4 sm:px-6 py-3 rounded-xl font-medium transition-all duration-300 disabled:opacity-50 cursor-pointer text-sm sm:text-base"
                     >
                        {loadingGenerate ? (
                           <span className="flex items-center justify-center space-x-2">
                              <span>Generating...</span>
                           </span>
                        ) : (
                           <span className="flex items-center justify-center space-x-2">
                              <Brain className="w-4 h-4 sm:w-5 sm:h-5" />
                              <span>Generate Questions</span>
                           </span>
                        )}
                     </button>
                  </div>
               </form>
            </div>
         </div>

         {/* Subject Dropdown */}
         {isSubjectDropdownOpen && !loadingGenerate && (
            <div
               ref={dropdownRef}
               className="fixed backdrop-blur-2xl bg-white/15 border border-white/30 rounded-xl shadow-2xl max-h-60 sm:max-h-72 overflow-y-auto z-[60]"
               style={{
                  top: dropdownPosition.top,
                  left: Math.max(8, dropdownPosition.left),
                  width: Math.min(dropdownPosition.width, window.innerWidth - 32),
                  maxWidth: dropdownPosition.width
               }}
            >
               <div className="py-1 sm:py-2">
                  {teacherAssignedSubjects.map((subject) => (
                     <div
                        key={subject._id}
                        onClick={() => handleSubjectSelect(subject)}
                        className="cursor-pointer w-full px-3 sm:px-4 py-2.5 sm:py-3 text-left hover:bg-white/20 transition-colors border-b border-white/10 last:border-b-0"
                     >
                        <p className="text-white font-medium flex items-center justify-between text-sm sm:text-base">
                           <span className="truncate pr-2">{subject.name} ({subject.code})</span>
                           {selectedSubjectId === subject._id && (
                              <CheckCircle className="w-3 h-3 sm:w-4 sm:h-4 text-green-400 flex-shrink-0" />
                           )}
                        </p>
                     </div>
                  ))}
               </div>
            </div>
         )}
      </>
   );
};

export default CreateQuestionSetModal;
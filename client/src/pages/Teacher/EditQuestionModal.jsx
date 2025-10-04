import React, { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Edit3, XCircle, CheckCircle, ChevronDown } from 'lucide-react';
import {
   updateQuestion,
   createQuestion
} from '../../redux/actions/questionActions';
import {
   QUESTION_UPDATE_RESET,
   QUESTION_CREATE_RESET
} from '../../redux/constants/questionConstants';

const EditQuestionModal = ({ isOpen, onClose, question, questionSetId, isNewQuestion = false }) => {
   const [editQuestionData, setEditQuestionData] = useState({
      text: '',
      options: [],
      correctAnswer: '',
      difficulty: ''
   });
   const [isCorrectAnswerDropdownOpen, setIsCorrectAnswerDropdownOpen] = useState(false);

   const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0, width: 0 });
   const dropdownRef = useRef(null);
   const buttonRef = useRef(null);

   const modalContentRef = useRef(null);

   const dispatch = useDispatch();

   const questionCreate = useSelector((state) => state.questionCreate || {});
   const { loading: loadingCreate, success: successCreate } = questionCreate;

   const questionUpdate = useSelector((state) => state.questionUpdate);
   const { loading: loadingUpdate, success: successUpdate } = questionUpdate;

   const isLoading = loadingUpdate || loadingCreate;

   useEffect(() => {
      if (isOpen) {
         const originalStyle = window.getComputedStyle(document.body).overflow;
         document.body.style.overflow = 'hidden';
         return () => {
            document.body.style.overflow = originalStyle;
         };
      }
   }, [isOpen]);

   useEffect(() => {
      if (isNewQuestion) {
         setEditQuestionData({
            text: '',
            options: ['', '', '', ''],
            correctAnswer: '',
            difficulty: 'medium',
         });
         setIsCorrectAnswerDropdownOpen(false);
      } else if (question) {
         setEditQuestionData({
            text: question.text,
            options: [...question.options],
            correctAnswer: question.correctAnswer,
            difficulty: question.difficulty,
         });
         setIsCorrectAnswerDropdownOpen(false);
      }
   }, [question, isNewQuestion]);

   useEffect(() => {
      if (successUpdate || successCreate) {
         // Reset the states after closing
         dispatch({ type: QUESTION_UPDATE_RESET });
         dispatch({ type: QUESTION_CREATE_RESET });
         onClose();
      }
   }, [successUpdate, successCreate, onClose, dispatch]);

   useEffect(() => {
      const handleClickOutside = (event) => {
         if (dropdownRef.current && !dropdownRef.current.contains(event.target) &&
            buttonRef.current && !buttonRef.current.contains(event.target)) {
            setIsCorrectAnswerDropdownOpen(false);
         }
      };

      if (isCorrectAnswerDropdownOpen) {
         document.addEventListener('mousedown', handleClickOutside);
         return () => {
            document.removeEventListener('mousedown', handleClickOutside);
         };
      }
   }, [isCorrectAnswerDropdownOpen]);

   useEffect(() => {
      const modalContent = modalContentRef.current;

      const handleScroll = () => {
         if (isCorrectAnswerDropdownOpen) {
            setIsCorrectAnswerDropdownOpen(false);
         }
      };

      if (modalContent) {
         modalContent.addEventListener('scroll', handleScroll);
      }

      return () => {
         if (modalContent) {
            modalContent.removeEventListener('scroll', handleScroll);
         }
      };
   }, [isCorrectAnswerDropdownOpen]);


   const handleBackdropClick = (e) => {
      if (e.target === e.currentTarget) {
         onClose();
      }
   };

   const getSelectedAnswerDisplay = () => {
      if (!editQuestionData.correctAnswer) return 'Select correct answer';
      const answerIndex = editQuestionData.options.findIndex(option => option === editQuestionData.correctAnswer);
      return answerIndex !== -1 ? `${String.fromCharCode(65 + answerIndex)}. ${editQuestionData.correctAnswer}` : 'Select correct answer';
   };

   const handleAnswerSelect = (option) => {
      setEditQuestionData({ ...editQuestionData, correctAnswer: option });
      setIsCorrectAnswerDropdownOpen(false);
   };

   const handleDropdownToggle = () => {
      if (!isCorrectAnswerDropdownOpen && buttonRef.current) {
         const rect = buttonRef.current.getBoundingClientRect();
         const viewportHeight = window.innerHeight;
         const spaceBelow = viewportHeight - rect.bottom;
         const spaceAbove = rect.top;
         const estimatedDropdownHeight = Math.min(editQuestionData.options.length * 60, 288);

         const direction = (spaceBelow < estimatedDropdownHeight && spaceAbove > spaceBelow) ? 'up' : 'down';

         setDropdownPosition({
            top: direction === 'up' ? rect.top - estimatedDropdownHeight - 4 : rect.bottom + 4,
            left: rect.left,
            width: rect.width
         });
      }
      setIsCorrectAnswerDropdownOpen(!isCorrectAnswerDropdownOpen);
   };

   const submitQuestionUpdateHandler = (e) => {
      e.preventDefault();
      if (!questionSetId) {
         console.error('Missing questionSetId');
         return;
      }

      if (isNewQuestion) {
         dispatch(createQuestion(questionSetId, editQuestionData));
      } else {
         if (!question) {
            console.error('Missing question');
            return;
         }
         dispatch(updateQuestion(questionSetId, question._id, editQuestionData));
      }
   };

   if (!isOpen) return null;

   return (
      <>
         <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-hidden"
            onClick={handleBackdropClick}
         >
            <div
               ref={modalContentRef}
               className="backdrop-blur-2xl bg-white/10 border border-white/20 rounded-3xl p-8 max-w-2xl w-full mx-4 relative max-h-[95vh] overflow-y-auto"
               onClick={(e) => e.stopPropagation()}
            >
               <div className="flex items-center justify-start mb-4 sm:mb-7 gap-6">
                  <div className="flex items-center justify-center w-16 h-16 rounded-full bg-blue-500/20 border border-blue-400/30">
                     <Edit3 className="w-8 h-8 text-blue-400" />
                  </div>
                  <h3 className="text-2xl font-bold text-white">
                     {isNewQuestion ? 'Add New Question' : 'Edit Question'}
                  </h3>
               </div>

               <form onSubmit={submitQuestionUpdateHandler} className="space-y-3 sm:space-y-6">
                  {/* Question Text */}
                  <div>
                     <label className="block text-white/80 text-sm font-medium mb-1 sm:mb-2">Question Text</label>
                     <textarea
                        value={editQuestionData.text}
                        onChange={(e) => setEditQuestionData({ ...editQuestionData, text: e.target.value })}
                        required
                        disabled={isLoading}
                        placeholder="Enter your question text..."
                        className="w-full px-4 py-3 backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:border-purple-400/50 focus:bg-white/15 transition-all resize-none disabled:opacity-50 min-h-[6.5rem] sm:min-h-[3rem]"
                     />
                  </div>

                  {/* Options */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                     {editQuestionData.options.map((option, index) => (
                        <div key={index}>
                           <label className="block text-white/80 text-sm font-medium mb-1 sm:mb-2">
                              Option {String.fromCharCode(65 + index)}
                           </label>
                           <input
                              type="text"
                              value={option}
                              onChange={(e) => {
                                 const newOptions = [...editQuestionData.options];
                                 newOptions[index] = e.target.value;
                                 setEditQuestionData({ ...editQuestionData, options: newOptions });
                              }}
                              required
                              disabled={isLoading}
                              placeholder={`Enter option ${String.fromCharCode(65 + index)}`}
                              className="w-full px-4 py-3 backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:border-purple-400/50 focus:bg-white/15 transition-all disabled:opacity-50"
                           />
                        </div>
                     ))}
                  </div>

                  {/* Correct Answer */}
                  <div>
                     <label className="block text-white/80 text-sm font-medium mb-1 sm:mb-2">Correct Answer</label>
                     <div className="relative">
                        <button
                           ref={buttonRef}
                           type="button"
                           onClick={handleDropdownToggle}
                           disabled={isLoading}
                           className="w-full px-4 py-3 backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl text-white focus:outline-none focus:border-purple-400/50 focus:bg-white/15 transition-all text-left flex items-center justify-between cursor-pointer disabled:opacity-50"
                        >
                           <span className={editQuestionData.correctAnswer ? "text-white" : "text-white/50"}>
                              {getSelectedAnswerDisplay()}
                           </span>
                           <ChevronDown className={`w-5 h-5 text-white/50 transform transition-transform duration-200 ${isCorrectAnswerDropdownOpen ? 'rotate-180' : 'rotate-0'}`} />
                        </button>
                     </div>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:space-x-4 space-y-3 sm:space-y-0 pt-4">
                     <button
                        type="button"
                        onClick={onClose}
                        disabled={isLoading}
                        className="w-full backdrop-blur-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white px-6 py-3 rounded-xl font-medium transition-all duration-300 disabled:opacity-50 cursor-pointer"
                     >
                        Cancel
                     </button>
                     <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full backdrop-blur-xl bg-purple-500/20 hover:bg-purple-500/30 border border-purple-400/30 text-purple-300 px-6 py-3 rounded-xl font-medium transition-all duration-300 disabled:opacity-50 cursor-pointer"
                     >
                        {isLoading ? (
                           <span className="flex items-center justify-center">Updating...</span>
                        ) : (
                           <span className="flex items-center justify-center space-x-2">
                              <CheckCircle className="w-5 h-5" />
                              <span>{isNewQuestion ? 'Add Question' : 'Update Question'}</span>
                           </span>
                        )}
                     </button>
                  </div>
               </form>
            </div>
         </div>

         {isCorrectAnswerDropdownOpen && !isLoading && (
            <div
               ref={dropdownRef}
               className="fixed backdrop-blur-2xl bg-white/15 border border-white/30 rounded-xl shadow-2xl max-h-72 overflow-y-auto z-[60]"
               style={{
                  top: dropdownPosition.top,
                  left: dropdownPosition.left,
                  width: dropdownPosition.width,
               }}
            >
               <div className="py-2">
                  {editQuestionData.options.map((option, index) => (
                     <div
                        key={index}
                        onClick={() => handleAnswerSelect(option)}
                        className="cursor-pointer w-full px-4 py-3 text-left hover:bg-white/20 transition-colors border-b border-white/10 last:border-b-0"
                     >
                        <p className="text-white font-medium flex items-center justify-between">
                           <span>{String.fromCharCode(65 + index)}. {option}</span>
                           {editQuestionData.correctAnswer === option && (
                              <CheckCircle className="w-4 h-4 text-green-400" />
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

export default EditQuestionModal;
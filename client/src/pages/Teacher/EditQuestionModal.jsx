import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Edit3, XCircle, CheckCircle } from 'lucide-react';
import { updateQuestion } from '../../redux/actions/questionActions';

const EditQuestionModal = ({ isOpen, onClose, question, questionSetId }) => {
   const [editQuestionData, setEditQuestionData] = useState({
      text: '',
      options: [],
      correctAnswer: '',
      difficulty: ''
   });
   const [isCorrectAnswerDropdownOpen, setIsCorrectAnswerDropdownOpen] = useState(false);

   const dispatch = useDispatch();

   const questionUpdate = useSelector((state) => state.questionUpdate);
   const { loading: loadingUpdate, error: errorUpdate, success: successUpdate } = questionUpdate;

   // Prevent body scrolling when modal is open
   useEffect(() => {
      if (isOpen) {
         // Store current scroll position
         const scrollY = window.scrollY;

         // Apply styles to prevent scrolling
         document.body.style.position = 'fixed';
         document.body.style.top = `-${scrollY}px`;
         document.body.style.left = '0';
         document.body.style.right = '0';
         document.body.style.overflow = 'hidden';
         document.body.style.width = '100%';

         return () => {
            // Restore styles and scroll position
            document.body.style.position = '';
            document.body.style.top = '';
            document.body.style.left = '';
            document.body.style.right = '';
            document.body.style.overflow = '';
            document.body.style.width = '';

            // Restore scroll position
            window.scrollTo(0, scrollY);
         };
      }
   }, [isOpen]);

   useEffect(() => {
      if (question) {
         setEditQuestionData({
            text: question.text,
            options: [...question.options],
            correctAnswer: question.correctAnswer,
            difficulty: question.difficulty,
         });
         setIsCorrectAnswerDropdownOpen(false);
      }
   }, [question]);

   // Close modal when update is successful
   useEffect(() => {
      if (successUpdate) {
         onClose();
      }
   }, [successUpdate, onClose]);

   const handleBackdropClick = (e) => {
      // Only close if clicking on the backdrop, not on the modal content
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

   const submitQuestionUpdateHandler = (e) => {
      e.preventDefault();
      if (!questionSetId || !question) {
         console.error('Missing questionSetId or question');
         return;
      }
      dispatch(updateQuestion(
         questionSetId,
         question._id,
         editQuestionData
      ));
   };

   if (!isOpen) return null;

   return (
      <div
         className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[9999] flex items-center justify-center p-4 overflow-hidden"
         onClick={handleBackdropClick}
         style={{ touchAction: 'none' }}
      >
         <div
            className="backdrop-blur-2xl bg-white/10 border border-white/20 rounded-3xl max-w-2xl w-full max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
         >
            {/* Fixed Header */}
            <div className="flex-shrink-0 p-8 pb-4">
               <div className="flex items-center justify-between">
                  <h3 className="text-2xl font-bold text-white flex items-center">
                     <Edit3 className="w-6 h-6 mr-3 text-blue-400" />
                     Edit Question
                  </h3>
                  <button
                     onClick={onClose}
                     disabled={loadingUpdate}
                     className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-3 hover:bg-white/15 transition-all duration-300 disabled:opacity-50 cursor-pointer"
                  >
                     <XCircle className="w-6 h-6 text-white" />
                  </button>
               </div>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto px-8 pb-8">
               {loadingUpdate && (
                  <div className="backdrop-blur-2xl bg-blue-500/10 border border-blue-400/30 rounded-2xl p-4 mb-6">
                     <div className="flex items-center space-x-3">
                        <div className="animate-spin w-5 h-5 border-2 border-blue-400 border-t-transparent rounded-full"></div>
                        <p className="text-blue-300">Updating question...</p>
                     </div>
                  </div>
               )}

               {errorUpdate && (
                  <div className="backdrop-blur-2xl bg-red-500/10 border border-red-400/30 rounded-2xl p-4 mb-6">
                     <div className="flex items-center space-x-3">
                        <XCircle className="w-5 h-5 text-red-400" />
                        <p className="text-red-300">{errorUpdate}</p>
                     </div>
                  </div>
               )}

               <form onSubmit={submitQuestionUpdateHandler} className="space-y-4">
                  {/* Question Text */}
                  <div>
                     <label className="block text-white font-medium mb-3">Question Text</label>
                     <textarea
                        value={editQuestionData.text}
                        onChange={(e) => setEditQuestionData({ ...editQuestionData, text: e.target.value })}
                        rows="2"
                        required
                        className="w-full backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl px-4 py-3 text-white placeholder-white/50 focus:outline-none focus:border-purple-400/50 focus:bg-white/15 transition-all resize-none"
                     />
                  </div>

                  {/* Options Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     {editQuestionData.options.map((option, index) => (
                        <div key={index}>
                           <label className="block text-white font-medium mb-3">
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
                              className="w-full backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl px-4 py-3 text-white placeholder-white/50 focus:outline-none focus:border-purple-400/50 focus:bg-white/15 transition-all"
                           />
                        </div>
                     ))}
                  </div>

                  {/* Correct Answer - Custom Dropdown */}
                  <div>
                     <label className="block text-white font-medium mb-3">Correct Answer</label>
                     <div className="relative w-full">
                        <CheckCircle className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-white/50 pointer-events-none z-10" />
                        <button
                           type="button"
                           onClick={() => setIsCorrectAnswerDropdownOpen(!isCorrectAnswerDropdownOpen)}
                           className="w-full h-14 pl-12 pr-10 py-1 text-left backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl text-white focus:outline-none focus:border-purple-400/50 focus:bg-white/15 transition-all appearance-none cursor-pointer"
                        >
                           {getSelectedAnswerDisplay()}
                        </button>
                        {/* Custom dropdown arrow */}
                        <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
                           <svg className="w-5 h-5 text-white/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                           </svg>
                        </div>
                        {/* Dropdown Menu */}
                        {isCorrectAnswerDropdownOpen && (
                           <div className="absolute top-full mt-2 w-full z-50">
                              <div className="bg-white/20 backdrop-blur-xl border border-white/30 rounded-2xl p-2 shadow-2xl max-h-60 overflow-y-auto">
                                 {editQuestionData.options.map((option, index) => (
                                    <div
                                       key={index}
                                       onClick={() => handleAnswerSelect(option)}
                                       className="p-3 text-white rounded-xl cursor-pointer hover:bg-white/20 transition-all duration-200 flex items-center justify-between"
                                    >
                                       <span>{String.fromCharCode(65 + index)}. {option}</span>
                                       {editQuestionData.correctAnswer === option && (
                                          <CheckCircle className="w-4 h-4 text-green-400" />
                                       )}
                                    </div>
                                 ))}
                              </div>
                           </div>
                        )}
                     </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex justify-end space-x-4 pt-6">
                     <button
                        type="button"
                        onClick={onClose}
                        disabled={loadingUpdate}
                        className="backdrop-blur-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white px-6 py-3 rounded-2xl font-medium transition-all duration-300 disabled:opacity-50 cursor-pointer"
                     >
                        Cancel
                     </button>
                     <button
                        type="submit"
                        disabled={loadingUpdate}
                        className="backdrop-blur-xl bg-gradient-to-r from-purple-500/20 to-blue-500/20 hover:from-purple-500/30 hover:to-blue-500/30 border border-purple-400/30 text-purple-300 px-6 py-3 rounded-2xl font-medium transition-all duration-300 flex items-center space-x-2 disabled:opacity-50 cursor-pointer"
                     >
                        <CheckCircle className="w-5 h-5" />
                        <span>{loadingUpdate ? 'Updating...' : 'Update Question'}</span>
                     </button>
                  </div>
               </form>
            </div>
         </div>
      </div>
   );
};

export default EditQuestionModal;
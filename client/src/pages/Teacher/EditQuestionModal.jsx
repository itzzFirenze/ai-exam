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

   const dispatch = useDispatch();

   const questionUpdate = useSelector((state) => state.questionUpdate);
   const { loading: loadingUpdate, error: errorUpdate, success: successUpdate } = questionUpdate;

   useEffect(() => {
      if (question) {
         setEditQuestionData({
            text: question.text,
            options: [...question.options],
            correctAnswer: question.correctAnswer,
            difficulty: question.difficulty,
         });
      }
   }, [question]);

   // Close modal when update is successful
   useEffect(() => {
      if (successUpdate) {
         onClose();
      }
   }, [successUpdate, onClose]);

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
      <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-60 p-4">
         <div className="backdrop-blur-2xl bg-white/10 border border-white/20 rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-8">
               <div className="flex items-center justify-between mb-6">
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

                  {/* Correct Answer - Full Width */}
                  <div>
                     <label className="block text-white font-medium mb-3">Correct Answer</label>
                     <select
                        value={editQuestionData.correctAnswer}
                        onChange={(e) => setEditQuestionData({ ...editQuestionData, correctAnswer: e.target.value })}
                        required
                        className="w-full h-14 backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl px-4 py-3 text-white focus:outline-none focus:border-purple-400/50 focus:bg-white/15 transition-all"
                     >
                        {editQuestionData.options.map((option, index) => (
                           <option key={index} value={option} className="bg-slate-800 text-white">
                              {String.fromCharCode(65 + index)}. {option}
                           </option>
                        ))}
                     </select>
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
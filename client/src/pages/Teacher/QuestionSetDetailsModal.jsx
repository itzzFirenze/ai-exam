import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
   Brain,
   Edit3,
   Trash2,
   XCircle,
   CheckCircle,
   BookOpen,
   Hash,
   FileText,
   Calendar
} from 'lucide-react';
import { deleteQuestion } from '../../redux/actions/questionActions';
import EditQuestionModal from './EditQuestionModal';
import DeleteConfirmationModal from './DeleteConfirmationModal'; // Add this import

const QuestionSetDetailsModal = ({
   isOpen,
   onClose,
   questionSet,
   loading,
   error
}) => {
   const [currentQuestionBeingEdited, setCurrentQuestionBeingEdited] = useState(null);
   const [showDeleteModal, setShowDeleteModal] = useState(false);
   const [questionToDelete, setQuestionToDelete] = useState(null);

   const dispatch = useDispatch();

   const questionUpdate = useSelector((state) => state.questionUpdate);
   const { loading: loadingUpdate, error: errorUpdate } = questionUpdate;

   const questionDelete = useSelector((state) => state.questionDelete || {});
   const { loading: loadingDelete, error: errorDelete } = questionDelete;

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

   const openEditQuestionForm = (question) => {
      setCurrentQuestionBeingEdited(question);
   };

   const closeEditQuestionForm = () => {
      setCurrentQuestionBeingEdited(null);
   };

   const openDeleteModal = (question) => {
      setQuestionToDelete(question);
      setShowDeleteModal(true);
   };

   const closeDeleteModal = () => {
      setShowDeleteModal(false);
      setQuestionToDelete(null);
   };

   const confirmDelete = () => {
      if (questionToDelete && questionSet._id) {
         dispatch(deleteQuestion(questionSet._id, questionToDelete._id));
         closeDeleteModal();
      } else {
         console.error('Missing questionSet ID or question to delete');
      }
   };

   if (!isOpen) return null;

   return (
      <>
         <div 
            className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={(e) => {
               // Only close if clicking on the backdrop, not on the modal content
               if (e.target === e.currentTarget) {
                  onClose();
               }
            }}
            style={{ touchAction: 'none' }}
         >
            <div 
               className="backdrop-blur-2xl bg-white/10 border border-white/20 rounded-3xl max-w-4xl w-full max-h-[90vh] flex flex-col"
               onClick={(e) => e.stopPropagation()}
            >
               {loading ? (
                  <div className="flex items-center justify-center py-12">
                     <div className="animate-spin w-8 h-8 border-2 border-purple-400 border-t-transparent rounded-full mr-3"></div>
                     <p className="text-white">Loading set details...</p>
                  </div>
               ) : error ? (
                  <div className="text-center py-12">
                     <XCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
                     <p className="text-red-300">{error}</p>
                  </div>
               ) : questionSet ? (
                  <>
                     {/* Fixed Header */}
                     <div className="flex-shrink-0 p-8 pb-4">
                        <div className="flex items-center justify-between">
                           <h2 className="text-3xl font-bold text-white">{questionSet.name.split(' - ')[0]}</h2>
                           <button
                              onClick={onClose}
                              className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-3 hover:bg-white/15 transition-all duration-300 cursor-pointer"
                           >
                              <XCircle className="w-6 h-6 text-white" />
                           </button>
                        </div>
                     </div>

                     {/* Scrollable Content */}
                     <div className="flex-1 overflow-y-auto px-8 pb-8">
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                           <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-4">
                              <p className="text-white/70 text-sm">Subject</p>
                              <p className="text-white font-semibold">
                                 {questionSet.subject ? `${questionSet.subject.name} (${questionSet.subject.code})` : 'N/A'}
                              </p>
                           </div>
                           <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-4">
                              <p className="text-white/70 text-sm">Total Questions</p>
                              <p className="text-white font-semibold">{questionSet.totalQuestions}</p>
                           </div>
                           <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-4">
                              <p className="text-white/70 text-sm">Source File</p>
                              <p className="text-white font-semibold">{questionSet.sourceDocumentName}</p>
                           </div>
                           <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-4">
                              <p className="text-white/70 text-sm">Last Modified</p>
                              <p className="text-white font-semibold">
                                 {new Date(questionSet.modifiedAt || questionSet.generatedAt).toLocaleDateString()}
                              </p>
                           </div>
                        </div>
                        <h3 className="text-2xl font-bold text-white mb-6 flex items-center">
                           <Brain className="w-6 h-6 mr-3 text-purple-400" />
                           Questions
                        </h3>

                        {(loadingUpdate || loadingDelete) && (
                           <div className="backdrop-blur-2xl bg-blue-500/10 border border-blue-400/30 rounded-2xl p-4 mb-6">
                              <div className="flex items-center space-x-3">
                                 <div className="animate-spin w-5 h-5 border-2 border-blue-400 border-t-transparent rounded-full"></div>
                                 <p className="text-blue-300">Processing question action...</p>
                              </div>
                           </div>
                        )}

                        {(errorUpdate || errorDelete) && (
                           <div className="backdrop-blur-2xl bg-red-500/10 border border-red-400/30 rounded-2xl p-4 mb-6">
                              <div className="flex items-center space-x-3">
                                 <XCircle className="w-5 h-5 text-red-400" />
                                 <p className="text-red-300">{errorUpdate || errorDelete}</p>
                              </div>
                           </div>
                        )}

                        {questionSet.questions && questionSet.questions.length > 0 ? (
                           <div className="space-y-6">
                              {questionSet.questions.map((q, index) => (
                                 <div key={q._id} className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-6">
                                    <div className="flex items-start justify-between mb-4">
                                       <h4 className="text-lg font-semibold text-white flex items-start">
                                          <span className="bg-purple-500/20 text-purple-300 px-3 py-1 rounded-full text-sm mr-3 mt-1">
                                             Q{index + 1}
                                          </span>
                                          <span className="flex-1">{q.text}</span>
                                       </h4>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
                                       {q.options.map((option, idx) => (
                                          <div
                                             key={idx}
                                             className={`backdrop-blur-xl border rounded-xl p-3 transition-all ${option === q.correctAnswer
                                                ? 'bg-green-500/20 border-green-400/30 text-green-300'
                                                : 'bg-white/5 border-white/10 text-white/80'
                                                }`}
                                          >
                                             <span className="font-medium">
                                                {String.fromCharCode(65 + idx)}. {option}
                                             </span>
                                             {option === q.correctAnswer && (
                                                <CheckCircle className="w-4 h-4 inline ml-2" />
                                             )}
                                          </div>
                                       ))}
                                    </div>

                                    <div className="flex items-center justify-between">
                                       <div className="flex items-center space-x-4">
                                          <div className="backdrop-blur-xl bg-blue-500/20 border border-blue-400/30 rounded-xl px-3 py-1">
                                             <span className="text-blue-300 text-sm font-medium">
                                                Correct: {q.correctAnswer}
                                             </span>
                                          </div>
                                          {/* <div className={`backdrop-blur-xl border rounded-xl px-3 py-1 ${q.difficulty === 'easy' ? 'bg-green-500/20 border-green-400/30 text-green-300' :
                                             q.difficulty === 'medium' ? 'bg-yellow-500/20 border-yellow-400/30 text-yellow-300' :
                                                'bg-red-500/20 border-red-400/30 text-red-300'
                                             }`}>
                                             <span className="text-sm font-medium capitalize">{q.difficulty}</span>
                                          </div> */}
                                       </div>

                                       <div className="flex items-center space-x-2">
                                          <button
                                             onClick={() => openEditQuestionForm(q)}
                                             disabled={loadingUpdate || loadingDelete}
                                             className="backdrop-blur-xl bg-blue-500/20 hover:bg-blue-500/30 border border-blue-400/30 text-blue-300 px-4 py-2 rounded-xl font-medium transition-all duration-300 flex items-center space-x-2 disabled:opacity-50 cursor-pointer"
                                          >
                                             <Edit3 className="w-4 h-4" />
                                             <span>Edit</span>
                                          </button>
                                          <button
                                             onClick={() => openDeleteModal(q)}
                                             disabled={loadingUpdate || loadingDelete}
                                             className="backdrop-blur-xl bg-red-500/20 hover:bg-red-500/30 border border-red-400/30 text-red-300 px-4 py-2 rounded-xl font-medium transition-all duration-300 flex items-center space-x-2 disabled:opacity-50 cursor-pointer"
                                          >
                                             <Trash2 className="w-4 h-4" />
                                             <span>Delete</span>
                                          </button>
                                       </div>
                                    </div>
                                 </div>
                              ))}
                           </div>
                        ) : (
                           <div className="text-center py-12">
                              <Brain className="w-16 h-16 text-white/30 mx-auto mb-4" />
                              <p className="text-white/70 text-lg">No questions in this set</p>
                           </div>
                        )}
                     </div>
                  </>
               ) : (
                  <div className="text-center py-12">
                     <XCircle className="w-16 h-16 text-white/30 mx-auto mb-4" />
                     <p className="text-white/70">No question set data available</p>
                  </div>
               )}
            </div>
         </div>

         {/* Edit Question Modal */}
         <EditQuestionModal
            isOpen={!!currentQuestionBeingEdited}
            onClose={closeEditQuestionForm}
            question={currentQuestionBeingEdited}
            questionSetId={questionSet?._id}
         />

         {/* Delete Confirmation Modal */}
         <DeleteConfirmationModal
            showModal={showDeleteModal}
            title="Delete Question"
            message="Are you sure you want to delete this question?"
            itemName={questionToDelete ? `"${questionToDelete.text.substring(0, 50)}${questionToDelete.text.length > 50 ? '...' : ''}"` : ""}
            warningText="This action cannot be undone and will permanently remove the question from the question set."
            confirmText="Delete Question"
            cancelText="Cancel"
            loading={loadingDelete}
            onConfirm={confirmDelete}
            onCancel={closeDeleteModal}
         />
      </>
   );
};

export default QuestionSetDetailsModal;
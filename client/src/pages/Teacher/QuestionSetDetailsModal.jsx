import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Brain, Edit3, Trash2, XCircle, X, CheckCircle } from 'lucide-react';
import {
   deleteQuestion,
   getQuestionSetDetails
} from '../../redux/actions/questionActions';
import EditQuestionModal from './EditQuestionModal';
import DeleteConfirmationModal from './DeleteConfirmationModal';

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
   const [isAddingNewQuestion, setIsAddingNewQuestion] = useState(false);

   const dispatch = useDispatch();

   const questionUpdate = useSelector((state) => state.questionUpdate);
   const { loading: loadingUpdate, error: errorUpdate } = questionUpdate;

   const questionDelete = useSelector((state) => state.questionDelete || {});
   const { loading: loadingDelete, error: errorDelete, success: successDelete } = questionDelete;

   const questionCreate = useSelector((state) => state.questionCreate || {});
   const { success: successCreate } = questionCreate;

   const questionUpdateState = useSelector((state) => state.questionUpdate || {});
   const { success: successUpdate } = questionUpdateState;

   useEffect(() => {
      if (isOpen) {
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

   useEffect(() => {
      if (successCreate || successUpdate || successDelete) {
         if (questionSet?._id) {
            dispatch(getQuestionSetDetails(questionSet._id));
         }
      }
   }, [successCreate, successUpdate, successDelete, questionSet?._id, dispatch]);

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
            className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-2 sm:p-4"
            onClick={(e) => {
               if (e.target === e.currentTarget) {
                  onClose();
               }
            }}
            style={{ touchAction: 'none' }}
         >
            <div
               className="backdrop-blur-2xl bg-white/10 border border-white/20 rounded-2xl sm:rounded-3xl max-w-4xl w-full max-h-[95vh] sm:max-h-[90vh] flex flex-col"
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
                     <div className="flex-shrink-0 p-4 sm:p-8 pb-2 sm:pb-4">
                        <div className="flex items-center justify-between">
                           <h2 className="text-xl sm:text-3xl font-bold text-white pr-4">{questionSet.name.split(' - ')[0]}</h2>
                           <button
                              onClick={onClose}
                              className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl sm:rounded-2xl p-2 sm:p-3 hover:bg-white/15 transition-all duration-300 cursor-pointer flex-shrink-0"
                           >
                              <X className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                           </button>
                        </div>
                     </div>

                     <div className="flex-1 overflow-y-auto px-4 sm:px-8 pb-4 sm:pb-8">
                        {/* <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-8">
                           <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl sm:rounded-2xl p-3 sm:p-4">
                              <p className="text-white/70 text-xs sm:text-sm">Subject</p>
                              <p className="text-white font-semibold text-sm sm:text-base">
                                 {questionSet.subject ? `${questionSet.subject.name} (${questionSet.subject.code})` : 'N/A'}
                              </p>
                           </div>
                           <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl sm:rounded-2xl p-3 sm:p-4">
                              <p className="text-white/70 text-xs sm:text-sm">Source File</p>
                              <p className="text-white font-semibold text-sm sm:text-base">{questionSet.sourceDocumentName}</p>
                           </div>
                           <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl sm:rounded-2xl p-3 sm:p-4 col-span-2 lg:col-span-1">
                              <p className="text-white/70 text-xs sm:text-sm">Total Questions</p>
                              <p className="text-white font-semibold text-sm sm:text-base break-words">{questionSet.totalQuestions}</p>
                           </div>
                           <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl sm:rounded-2xl p-3 sm:p-4 col-span-2 lg:col-span-1">
                              <p className="text-white/70 text-xs sm:text-sm">Last Modified</p>
                              <p className="text-white font-semibold text-sm sm:text-base">
                                 {new Date(questionSet.modifiedAt || questionSet.generatedAt).toLocaleDateString()}
                              </p>
                           </div>
                        </div> */}

                        <div className="flex items-center justify-between mb-4 sm:mb-6">
                           <h3 className="text-xl sm:text-2xl font-bold text-white flex items-center">
                              <Brain className="w-5 h-5 sm:w-6 sm:h-6 mr-2 sm:mr-3 text-purple-400" />
                              Questions
                           </h3>
                           <button
                              onClick={() => setIsAddingNewQuestion(true)}
                              disabled={loadingUpdate || loadingDelete}
                              className="backdrop-blur-xl bg-green-500/20 hover:bg-green-500/30 border border-green-400/30 text-green-300 px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg sm:rounded-xl font-medium transition-all duration-300 flex items-center space-x-1.5 sm:space-x-2 disabled:opacity-50 cursor-pointer text-xs sm:text-sm"
                           >
                              <span>Add Question</span>
                           </button>
                        </div>

                        {(loadingUpdate || loadingDelete) && (
                           <div className="backdrop-blur-2xl bg-blue-500/10 border border-blue-400/30 rounded-xl sm:rounded-2xl p-3 sm:p-4 mb-4 sm:mb-6">
                              <div className="flex items-center space-x-3">
                                 <div className="animate-spin w-4 h-4 sm:w-5 sm:h-5 border-2 border-blue-400 border-t-transparent rounded-full"></div>
                                 <p className="text-blue-300 text-sm sm:text-base">Processing question action...</p>
                              </div>
                           </div>
                        )}

                        {(errorUpdate || errorDelete) && (
                           <div className="backdrop-blur-2xl bg-red-500/10 border border-red-400/30 rounded-xl sm:rounded-2xl p-3 sm:p-4 mb-4 sm:mb-6">
                              <div className="flex items-center space-x-3">
                                 <XCircle className="w-4 h-4 sm:w-5 sm:h-5 text-red-400" />
                                 <p className="text-red-300 text-sm sm:text-base">{errorUpdate || errorDelete}</p>
                              </div>
                           </div>
                        )}

                        {questionSet.questions && questionSet.questions.length > 0 ? (
                           <div className="space-y-4 sm:space-y-6">
                              {questionSet.questions.map((q, index) => (
                                 <div key={q._id} className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-xl sm:rounded-2xl p-4 sm:p-6">
                                    <div className="flex items-start justify-between mb-3 sm:mb-4">
                                       <h4 className="text-base sm:text-lg font-semibold text-white flex items-start">
                                          <span className="bg-purple-500/20 text-purple-300 px-2 py-1 sm:px-3 sm:py-1 rounded-full text-xs sm:text-sm mr-2 sm:mr-3 mt-0.5 sm:mt-1 flex-shrink-0">
                                             Q{index + 1}
                                          </span>
                                          <span className="flex-1 text-sm sm:text-base leading-relaxed">{q.text}</span>
                                       </h4>
                                    </div>

                                    <div className="grid grid-cols-1 gap-2 sm:gap-3 mb-3 sm:mb-4">
                                       {q.options.map((option, idx) => (
                                          <div
                                             key={idx}
                                             className={`backdrop-blur-xl border rounded-lg sm:rounded-xl p-2.5 sm:p-3 transition-all ${option === q.correctAnswer
                                                ? 'bg-green-500/20 border-green-400/30 text-green-300'
                                                : 'bg-white/5 border-white/10 text-white/80'
                                                }`}
                                          >
                                             <span className="font-medium text-sm sm:text-base">
                                                {String.fromCharCode(65 + idx)}. {option}
                                             </span>
                                             {option === q.correctAnswer && (
                                                <CheckCircle className="w-3 h-3 sm:w-4 sm:h-4 inline ml-2" />
                                             )}
                                          </div>
                                       ))}
                                    </div>

                                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-3 sm:space-y-0">
                                       <div className="flex flex-wrap items-center gap-2 sm:gap-4">
                                          <div className="backdrop-blur-xl bg-blue-500/20 border border-blue-400/30 rounded-lg sm:rounded-xl px-2.5 py-1 sm:px-3 sm:py-1">
                                             <span className="text-blue-300 text-xs sm:text-sm font-medium">
                                                <span className="sm:hidden">
                                                   Correct: {q.correctAnswer.length > 20 ? q.correctAnswer.substring(0, 20) + '...' : q.correctAnswer}
                                                </span>
                                                <span className="hidden sm:inline">
                                                   Correct: {q.correctAnswer.length > 60 ? q.correctAnswer.substring(0, 50) + '...' : q.correctAnswer}
                                                </span>
                                             </span>
                                          </div>
                                          <div className={`backdrop-blur-xl border rounded-lg sm:rounded-xl px-2.5 py-1 sm:px-3 sm:py-1 ${q.difficulty === 'easy' ? 'bg-green-500/20 border-green-400/30 text-green-300' :
                                             q.difficulty === 'medium' ? 'bg-yellow-500/20 border-yellow-400/30 text-yellow-300' :
                                                'bg-red-500/20 border-red-400/30 text-red-300'
                                             }`}>
                                             <span className="text-xs sm:text-sm font-medium capitalize">{q.difficulty}</span>
                                          </div>
                                       </div>

                                       <div className="flex items-center space-x-2 sm:space-x-2">
                                          <button
                                             onClick={() => openEditQuestionForm(q)}
                                             disabled={loadingUpdate || loadingDelete}
                                             className="backdrop-blur-xl bg-blue-500/20 hover:bg-blue-500/30 border border-blue-400/30 text-blue-300 px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg sm:rounded-xl font-medium transition-all duration-300 flex items-center space-x-1.5 sm:space-x-2 disabled:opacity-50 cursor-pointer text-xs sm:text-sm flex-1 sm:flex-none justify-center"
                                          >
                                             <Edit3 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                                             <span>Edit</span>
                                          </button>
                                          <button
                                             onClick={() => openDeleteModal(q)}
                                             disabled={loadingUpdate || loadingDelete}
                                             className="backdrop-blur-xl bg-red-500/20 hover:bg-red-500/30 border border-red-400/30 text-red-300 px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg sm:rounded-xl font-medium transition-all duration-300 flex items-center space-x-1.5 sm:space-x-2 disabled:opacity-50 cursor-pointer text-xs sm:text-sm flex-1 sm:flex-none justify-center"
                                          >
                                             <Trash2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                                             <span>Delete</span>
                                          </button>
                                       </div>
                                    </div>
                                 </div>
                              ))}
                           </div>
                        ) : (
                           <div className="text-center py-8 sm:py-12">
                              <Brain className="w-12 h-12 sm:w-16 sm:h-16 text-white/30 mx-auto mb-3 sm:mb-4" />
                              <p className="text-white/70 text-base sm:text-lg">No questions in this set</p>
                           </div>
                        )}
                     </div>
                  </>
               ) : (
                  <div className="text-center py-8 sm:py-12">
                     <XCircle className="w-12 h-12 sm:w-16 sm:h-16 text-white/30 mx-auto mb-3 sm:mb-4" />
                     <p className="text-white/70 text-sm sm:text-base">No question set data available</p>
                  </div>
               )}
            </div>
         </div>

         {/* Edit Question Modal */}
         <EditQuestionModal
            isOpen={!!currentQuestionBeingEdited || isAddingNewQuestion}
            onClose={() => {
               closeEditQuestionForm();
               setIsAddingNewQuestion(false);
            }}
            question={currentQuestionBeingEdited}
            questionSetId={questionSet?._id}
            isNewQuestion={isAddingNewQuestion}
         />

         {/* Delete Confirmation Modal */}
         <DeleteConfirmationModal
            showModal={showDeleteModal}
            title="Delete Question"
            message="Are you sure you want to delete this question?"
            itemName={questionToDelete ? `"${questionToDelete.text.substring(0, 50)}${questionToDelete.text.length > 50 ? '...' : ''}"` : ""}
            warningText="This action cannot be undone and will permanently remove the question from the question set."
            confirmText="Delete"
            cancelText="Cancel"
            loading={loadingDelete}
            onConfirm={confirmDelete}
            onCancel={closeDeleteModal}
         />
      </>
   );
};

export default QuestionSetDetailsModal;
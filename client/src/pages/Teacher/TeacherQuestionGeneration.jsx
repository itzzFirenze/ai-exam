import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { Brain, Plus, ArrowLeft, FileText, BookOpen, Hash, Eye, XCircle, CheckCircle, Search, ArrowUpDown, ArrowUp, ArrowDown, Layers, Trash2 } from 'lucide-react';
import {
   listQuestionSets,
   getQuestionSetDetails,
   deleteQuestionSet
} from '../../redux/actions/questionActions';
import { listSubjects } from '../../redux/actions/subjectActions';
import {
   QUESTION_SET_DELETE_RESET,
   QUESTION_SET_DETAILS_RESET,
} from '../../redux/constants/questionConstants';
import QuestionSetDetailsModal from './QuestionSetDetailsModal';
import CreateQuestionSetModal from './CreateQuestionSetModal';
import DeleteConfirmationModal from './DeleteConfirmationModal';

const TeacherQuestionGeneration = () => {
   const [message, setMessage] = useState(null);
   const [showQuestionSetModal, setShowQuestionSetModal] = useState(false);
   const [showCreateModal, setShowCreateModal] = useState(false);
   const [searchTerm, setSearchTerm] = useState('');
   const [sortOrder, setSortOrder] = useState('date');
   const [showDeleteModal, setShowDeleteModal] = useState(false);
   const [questionSetToDelete, setQuestionSetToDelete] = useState(null);

   const dispatch = useDispatch();
   const navigate = useNavigate();

   const userLogin = useSelector((state) => state.userLogin);
   const { userInfo } = userLogin;

   const subjectList = useSelector((state) => state.subjectList);
   const { subjects } = subjectList;

   const questionGenerate = useSelector((state) => state.questionGenerate);
   const { success: successGenerate, error: errorGenerate, questionSet: generatedQuestionSet } = questionGenerate;

   const questionSetList = useSelector((state) => state.questionSetList);
   const { loading: loadingQuestionSets, error: errorQuestionSets, questionSets } = questionSetList;

   const questionSetDetails = useSelector((state) => state.questionSetDetails);
   const { loading: loadingSetDetails, error: errorSetDetails, questionSet: detailedQuestionSet } = questionSetDetails;

   const questionSetDelete = useSelector((state) => state.questionSetDelete);
   const { success: successDelete, error: errorDelete, loading: loadingDelete } = questionSetDelete;

   useEffect(() => {
      if (userInfo && userInfo.role === 'teacher' && userInfo.isVerified) {
         dispatch(listSubjects());
         dispatch(listQuestionSets());
      } else {
         navigate('/login?message=pending_verification');
      }
   }, [dispatch, navigate, userInfo]);

   useEffect(() => {
      if (successGenerate) {
         setMessage({
            type: 'success',
            text: `Successfully generated ${generatedQuestionSet?.totalQuestions} questions!`
         });
         dispatch(listQuestionSets());
      }
      if (errorGenerate) {
         setMessage({ type: 'error', text: `Error generating questions: ${errorGenerate}` });
      }
   }, [dispatch, successGenerate, errorGenerate, generatedQuestionSet]);

   useEffect(() => {
      if (successDelete) {
         setMessage({
            type: 'success',
            text: 'Question set deleted successfully!'
         });

         setShowDeleteModal(false);
         setQuestionSetToDelete(null);

         dispatch(listQuestionSets());

         dispatch({ type: QUESTION_SET_DELETE_RESET });
      }

      if (errorDelete) {
         setMessage({ type: 'error', text: `Error deleting: ${errorDelete}` });

         setShowDeleteModal(false);
         setQuestionSetToDelete(null);

         dispatch({ type: QUESTION_SET_DELETE_RESET });
      }
   }, [dispatch, successDelete, errorDelete]);

   const openQuestionSetDetails = (setId) => {
      setShowQuestionSetModal(true);
      dispatch(getQuestionSetDetails(setId));
   };

   const closeQuestionSetDetails = () => {
      setShowQuestionSetModal(false);
      dispatch({ type: QUESTION_SET_DETAILS_RESET });
   };

   const openCreateModal = () => {
      setShowCreateModal(true);
   };

   const closeCreateModal = () => {
      setShowCreateModal(false);
   };

   const handleDelete = (questionSet) => {
      setQuestionSetToDelete(questionSet);
      setShowDeleteModal(true);
   };

   const confirmDelete = () => {
      if (questionSetToDelete) {
         dispatch(deleteQuestionSet(questionSetToDelete._id));
      }
   };

   const cancelDelete = () => {
      setShowDeleteModal(false);
      setQuestionSetToDelete(null);
   };

   const handleSortToggle = () => {
      if (sortOrder === 'date') {
         setSortOrder('asc');
      } else if (sortOrder === 'asc') {
         setSortOrder('desc');
      } else {
         setSortOrder('date');
      }
   };

   const getSortIcon = () => {
      switch (sortOrder) {
         case 'asc': return ArrowUp;
         case 'desc': return ArrowDown;
         case 'date': return ArrowUpDown;
         default: return ArrowUpDown;
      }
   };

   const filteredAndSortedQuestionSets = questionSets?.filter(set => {
      const matchesSearch = set.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
         (set.subject?.name && set.subject.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
         (set.subject?.code && set.subject.code.toLowerCase().includes(searchTerm.toLowerCase()));
      return matchesSearch;
   }).sort((a, b) => {
      switch (sortOrder) {
         case 'asc':
            return a.name.toLowerCase().localeCompare(b.name.toLowerCase());
         case 'desc':
            return b.name.toLowerCase().localeCompare(a.name.toLowerCase());
         case 'date':
         default:
            return new Date(b.generatedAt || 0) - new Date(a.generatedAt || 0);
      }
   }) || [];

   useEffect(() => {
      if (message) {
         const timer = setTimeout(() => setMessage(null), 5000);
         return () => clearTimeout(timer);
      }
   }, [message]);

   return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 py-30 sm:py-36 px-4 sm:px-6 font-inter">
         <div className="max-w-7xl mx-auto">
            {/* Header Section */}
            <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-3xl p-4 sm:p-8 mb-6 sm:mb-8">
               <div className="flex flex-col md:flex-row items-start md:items-center justify-between">
                  <div className="flex items-center space-x-4">
                     <Link
                        to="/teacher/dashboard"
                        className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-3 hover:bg-white/15 transition-all duration-300"
                     >
                        <ArrowLeft className="w-6 h-6 text-white" />
                     </Link>
                     <div>
                        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-2">
                           Question Generation
                        </h1>
                        <p className="text-white/70 text-sm sm:text-base">Generate and manage question sets from PDF notes</p>
                     </div>
                  </div>
                  <div className="mt-6 md:mt-0 w-full md:w-auto">
                     <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl px-4 sm:px-6 py-3 text-center">
                        <p className="text-white/80 text-sm">Total Question Sets</p>
                        <p className="text-white font-semibold text-xl">{questionSets?.length || 0}</p>
                     </div>
                  </div>
               </div>
            </div>

            {/* Messages */}
            {message && (
               <div className={`backdrop-blur-2xl ${message.type === 'error' ? 'bg-red-500/10 border-red-400/30' : 'bg-green-500/10 border-green-400/30'} border rounded-2xl p-4 sm:p-6 mb-6 sm:mb-8`}>
                  <div className="flex items-center space-x-3">
                     {message.type === 'error' ?
                        <XCircle className="w-6 h-6 text-red-400 flex-shrink-0" /> :
                        <CheckCircle className="w-6 h-6 text-green-400 flex-shrink-0" />
                     }
                     <div>
                        <p className={`${message.type === 'error' ? 'text-red-300' : 'text-green-300'} font-semibold`}>
                           {message.type === 'error' ? 'Error' : 'Success'}
                        </p>
                        <p className={`${message.type === 'error' ? 'text-red-200' : 'text-green-200'} text-sm sm:text-base`}>
                           {message.text}
                        </p>
                     </div>
                  </div>
               </div>
            )}

            {/* Search and Filter Controls */}
            <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-3xl p-4 sm:p-6 mb-6 sm:mb-8">
               <div className="flex flex-col sm:flex-row gap-4">
                  <div className="flex-1 relative">
                     <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-white/50 z-10" />
                     <input
                        type="text"
                        placeholder="Search by set name, subject..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-12 pr-4 py-3 backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl text-white placeholder-white/50 focus:outline-none focus:border-purple-400/50 focus:bg-white/15 transition-all"
                     />
                  </div>
                  <button
                     onClick={handleSortToggle}
                     className="cursor-pointer flex-shrink-0 flex items-center justify-center space-x-2 backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl px-4 py-3 text-white hover:bg-white/15 transition-all duration-300 sm:w-40"
                     title={`Sort ${sortOrder === 'date' ? 'A-Z' : sortOrder === 'asc' ? 'Z-A' : 'Date'}`}
                  >
                     {React.createElement(getSortIcon(), {
                        className: "w-5 h-5"
                     })}
                     <span className="hidden sm:inline">
                        Sort {sortOrder === 'date' ? 'A-Z' : sortOrder === 'asc' ? 'Z-A' : 'Date'}
                     </span>
                  </button>
               </div>
            </div>

            {/* Question Sets */}
            {loadingQuestionSets ? (
               <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-3xl p-8">
                  <div className="flex items-center justify-center space-x-3">
                     <div className="animate-spin w-8 h-8 border-2 border-purple-400 border-t-transparent rounded-full"></div>
                     <p className="text-white text-lg">Loading question sets...</p>
                  </div>
               </div>
            ) : errorQuestionSets ? (
               <div className="backdrop-blur-2xl bg-red-500/10 border border-red-400/30 rounded-3xl p-8">
                  <div className="flex items-center space-x-3">
                     <XCircle className="w-6 h-6 text-red-400" />
                     <p className="text-red-300">{errorQuestionSets}</p>
                  </div>
               </div>
            ) : (
               <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-3xl overflow-hidden">
                  <div className="p-4 sm:p-6 border-b border-white/10">
                     <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between space-y-4 sm:space-y-0">
                        <div className="flex items-center space-x-3">
                           <div className="backdrop-blur-xl bg-gradient-to-r from-blue-500/20 to-purple-500/20 border border-blue-400/30 rounded-2xl p-3">
                              <Layers className="w-6 h-6 text-blue-300" />
                           </div>
                           <h2 className="text-xl sm:text-2xl font-bold text-white">Your Question Sets</h2>
                        </div>
                        <button
                           onClick={openCreateModal}
                           className="w-full sm:w-auto backdrop-blur-xl bg-gradient-to-r from-purple-500/20 to-blue-500/20 hover:from-purple-500/30 hover:to-blue-500/30 border border-purple-400/30 text-purple-300 px-6 py-3 rounded-2xl font-medium transition-all duration-300 flex items-center justify-center space-x-2 cursor-pointer"
                        >
                           <Plus className="w-5 h-5" />
                           <span>Create Question Set</span>
                        </button>
                     </div>
                  </div>

                  {filteredAndSortedQuestionSets.length === 0 ? (
                     <div className="p-8 sm:p-12 text-center">
                        <Brain className="w-16 h-16 text-white/30 mx-auto mb-4" />
                        <p className="text-white/70 text-lg mb-2">No question sets found</p>
                        <p className="text-white/50 text-sm sm:text-base">Generate your first question set using the Create Question Set button</p>
                     </div>
                  ) : (
                     <>
                        {/* Desktop Table View - Hidden on mobile */}
                        <div className="hidden lg:block overflow-x-auto">
                           <table className="w-full">
                              <thead className="bg-white/10 border-b border-white/20">
                                 <tr>
                                    <th className="text-center p-6 text-white font-semibold align-middle">Set Name</th>
                                    <th className="text-center p-6 text-white font-semibold align-middle">Subject</th>
                                    <th className="text-center p-6 text-white font-semibold align-middle">Questions</th>
                                    <th className="text-center p-6 text-white font-semibold align-middle">Source File</th>
                                    <th className="text-center p-6 text-white font-semibold align-middle">Actions</th>
                                 </tr>
                              </thead>
                              <tbody>
                                 {filteredAndSortedQuestionSets.map((set, index) => (
                                    <tr
                                       key={set._id}
                                       className={`border-b border-white/10 hover:bg-white/5 transition-colors align-middle ${index % 2 === 0 ? 'bg-white/2' : ''}`}
                                    >
                                       <td className="p-6 align-middle text-center">
                                          <span className="text-white font-medium">
                                             {set.name.split(' - ')[0]}
                                          </span>
                                       </td>
                                       <td className="p-6 align-middle text-center">
                                          {set.subject ? (
                                             <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full border bg-blue-500/20 text-blue-300 border-blue-400/30">
                                                <BookOpen className="w-4 h-4" />
                                                <span>{set.subject.name} ({set.subject.code})</span>
                                             </div>
                                          ) : (
                                             <span className="text-white/50">N/A</span>
                                          )}
                                       </td>
                                       <td className="p-6 align-middle text-center">
                                          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full border bg-green-500/20 text-green-300 border-green-400/30">
                                             <Hash className="w-4 h-4" />
                                             <span>{set.totalQuestions}</span>
                                          </div>
                                       </td>
                                       <td className="p-6 align-middle text-center">
                                          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full border bg-orange-500/20 text-orange-300 border-orange-400/30">
                                             <FileText className="w-4 h-4" />
                                             <span className="truncate max-w-32">{set.sourceDocumentName}</span>
                                          </div>
                                       </td>
                                       <td className="p-6 align-middle">
                                          <div className="flex items-center justify-center space-x-2">
                                             <button
                                                onClick={() => openQuestionSetDetails(set._id)}
                                                className="backdrop-blur-xl bg-purple-500/20 hover:bg-purple-500/30 border border-purple-400/30 text-purple-300 px-4 py-2 rounded-xl font-medium transition-all duration-300 flex items-center space-x-2 cursor-pointer min-w-34"
                                             >
                                                <Eye className="w-4 h-4" />
                                                <span>View/Edit</span>
                                             </button>

                                             <div className="relative group">
                                                <button
                                                   onClick={() => handleDelete(set)}
                                                   disabled={loadingDelete || set.isUsedInExam}
                                                   className="backdrop-blur-xl bg-red-500/20 hover:bg-red-500/30 border border-red-400/30 text-red-300 px-4 py-2 rounded-xl font-medium transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2 cursor-pointer"
                                                >
                                                   <Trash2 className="w-4 h-4" />
                                                   <span>Delete</span>
                                                </button>

                                                <div className="absolute bottom-full mb-2 right-0 px-3 py-2 backdrop-blur-xl bg-white/20 border border-white/20 text-white text-sm rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50 min-w-max">
                                                   {set.isUsedInExam ? "Can't delete. Used for exam" : "Delete Question Set"}
                                                   <div className="absolute top-full right-4 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-white/20"></div>
                                                </div>
                                             </div>
                                          </div>
                                       </td>
                                    </tr>
                                 ))}
                              </tbody>
                           </table>
                        </div>

                        {/* Mobile Card View */}
                        <div className="lg:hidden space-y-4 p-4">
                           {filteredAndSortedQuestionSets.map((set) => (
                              <div
                                 key={set._id}
                                 className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-4 hover:bg-white/15 transition-all duration-300"
                              >
                                 {/* Card Header */}
                                 <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 space-y-2 sm:space-y-0">
                                    <h3 className="text-white font-semibold text-lg truncate pr-2">
                                       {set.name.split(' - ')[0]}
                                    </h3>
                                    <div className="flex items-center space-x-2">
                                       <div className="inline-flex items-center space-x-1 px-2 py-1 rounded-full border bg-green-500/20 text-green-300 border-green-400/30 text-sm">
                                          <Hash className="w-3 h-3" />
                                          <span>{set.totalQuestions}</span>
                                       </div>
                                    </div>
                                 </div>

                                 {/* Card Content */}
                                 <div className="space-y-3 mb-4">
                                    {/* Subject */}
                                    <div className="flex items-center justify-between gap-2">
                                       <span className="text-white/70 text-sm font-medium">Subject:</span>
                                       {set.subject ? (
                                          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full border bg-blue-500/20 text-blue-300 border-blue-400/30 text-sm">
                                             <BookOpen className="w-3 h-3" />
                                             <span>{set.subject.name} ({set.subject.code})</span>
                                          </div>
                                       ) : (
                                          <span className="text-white/50 text-sm">N/A</span>
                                       )}
                                    </div>

                                    {/* Source File */}
                                    <div className="flex items-center justify-between">
                                       <span className="text-white/70 text-sm font-medium">Source:</span>
                                       <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full border bg-orange-500/20 text-orange-300 border-orange-400/30 text-sm max-w-48">
                                          <FileText className="w-3 h-3 flex-shrink-0" />
                                          <span className="truncate">{set.sourceDocumentName}</span>
                                       </div>
                                    </div>
                                 </div>

                                 {/* Action Buttons */}
                                 <div className="flex flex-col sm:flex-row gap-2">
                                    <button
                                       onClick={() => openQuestionSetDetails(set._id)}
                                       className="flex-1 backdrop-blur-xl bg-purple-500/20 hover:bg-purple-500/30 border border-purple-400/30 text-purple-300 px-4 py-2 rounded-xl font-medium transition-all duration-300 flex items-center justify-center space-x-2"
                                    >
                                       <Eye className="w-4 h-4" />
                                       <span>View/Edit</span>
                                    </button>

                                    <button
                                       onClick={() => handleDelete(set)}
                                       disabled={loadingDelete || set.isUsedInExam}
                                       className="flex-1 backdrop-blur-xl bg-red-500/20 hover:bg-red-500/30 border border-red-400/30 text-red-300 px-4 py-2 rounded-xl font-medium transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                                       title={set.isUsedInExam ? "Can't delete. Used for exam" : "Delete Question Set"}
                                    >
                                       <Trash2 className="w-4 h-4" />
                                       <span>Delete</span>
                                    </button>
                                 </div>

                                 {/* Warning for used in exam */}
                                 {set.isUsedInExam && (
                                    <div className="mt-2 text-amber-300 text-xs text-center bg-amber-500/10 border border-amber-400/30 rounded-lg py-1">
                                       Cannot delete - Used in exam
                                    </div>
                                 )}
                              </div>
                           ))}
                        </div>
                     </>
                  )}
               </div>
            )}
         </div>

         {/* Question Set Details Modal */}
         <QuestionSetDetailsModal
            isOpen={showQuestionSetModal}
            onClose={closeQuestionSetDetails}
            questionSet={detailedQuestionSet}
            loading={loadingSetDetails}
            error={errorSetDetails}
         />

         {/* Create Question Set Modal */}
         <CreateQuestionSetModal
            isOpen={showCreateModal}
            onClose={closeCreateModal}
            subjects={subjects || []}
            userInfo={userInfo}
         />

         {/* Delete Confirmation Modal */}
         <DeleteConfirmationModal
            showModal={showDeleteModal}
            title="Delete Question Set"
            message="Are you sure you want to delete this question set?"
            itemName={questionSetToDelete?.name}
            itemId={questionSetToDelete?._id}
            warningText="This action cannot be undone. All questions in this set will be permanently deleted."
            confirmText="Delete"
            cancelText="Cancel"
            loading={loadingDelete}
            onConfirm={confirmDelete}
            onCancel={cancelDelete}
         />
      </div>
   );
};

export default TeacherQuestionGeneration;
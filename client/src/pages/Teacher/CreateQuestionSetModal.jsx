import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
   Brain,
   Upload,
   FileText,
   XCircle,
   CheckCircle,
   X,
} from 'lucide-react';
import { generateQuestions } from '../../redux/actions/questionActions';
import { QUESTION_GENERATE_RESET } from '../../redux/constants/questionConstants';

const CreateQuestionSetModal = ({ isOpen, onClose, subjects, userInfo }) => {
   const [moduleName, setModuleName] = useState('');
   const [numberOfQuestions, setNumberOfQuestions] = useState(3);
   const [pdfFile, setPdfFile] = useState(null);
   const [selectedSubjectId, setSelectedSubjectId] = useState('');
   const [message, setMessage] = useState(null);

   const dispatch = useDispatch();

   const subjectList = useSelector((state) => state.subjectList);
   const { loading: loadingSubjects, error: errorSubjects } = subjectList;

   const questionGenerate = useSelector((state) => state.questionGenerate);
   const { loading: loadingGenerate, error: errorGenerate, success: successGenerate, questionSet: generatedQuestionSet } = questionGenerate;

   // Memoize filtered subjects for the current teacher to prevent useEffect dependency issues
   const teacherAssignedSubjects = useMemo(() => {
      return subjects?.filter(subject =>
         subject.assignedTeachers.some(teacher => teacher._id === userInfo?.profile?._id)
      ) || [];
   }, [subjects, userInfo?.profile?._id]);

   // Memoize resetForm function to prevent useEffect dependency issues
   const resetForm = useCallback(() => {
      setModuleName('');
      setNumberOfQuestions(3);
      setPdfFile(null);
      setMessage(null);
      if (teacherAssignedSubjects.length > 0) {
         setSelectedSubjectId(teacherAssignedSubjects[0]._id);
      }
   }, [teacherAssignedSubjects]);

   // Set default subject when subjects load
   useEffect(() => {
      if (teacherAssignedSubjects.length > 0 && !selectedSubjectId) {
         setSelectedSubjectId(teacherAssignedSubjects[0]._id);
      }
   }, [teacherAssignedSubjects, selectedSubjectId]);

   // Handle generation success/error
   useEffect(() => {
      if (successGenerate) {
         setMessage({
            type: 'success',
            text: `Successfully generated ${generatedQuestionSet?.totalQuestions} questions!`
         });
         // Reset form and close modal after a delay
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

   // Clear message after 5 seconds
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
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
         <div className="backdrop-blur-2xl bg-white/10 border border-white/20 rounded-3xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="sticky top-0 backdrop-blur-2xl bg-white/10 border-b border-white/20 p-6">
               <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                     <div className="backdrop-blur-xl bg-gradient-to-r from-purple-500/20 to-blue-500/20 border border-purple-400/30 rounded-2xl p-3">
                        <Brain className="w-6 h-6 text-purple-300" />
                     </div>
                     <h2 className="text-2xl font-bold text-white">Create New Question Set</h2>
                  </div>
                  <button
                     onClick={handleClose}
                     disabled={loadingGenerate}
                     className="backdrop-blur-xl bg-white/10 hover:bg-white/20 border border-white/20 rounded-2xl p-2 transition-all duration-300 disabled:opacity-50 cursor-pointer"
                  >
                     <XCircle className="w-6 h-6 text-white" />
                  </button>
               </div>
            </div>

            {/* Modal Content */}
            <div className="p-6">
               {/* Loading State for Generation */}
               {loadingGenerate && (
                  <div className="backdrop-blur-2xl bg-blue-500/10 border border-blue-400/30 rounded-2xl p-6 mb-6">
                     <div className="flex items-center space-x-3">
                        <div className="animate-spin w-6 h-6 border-2 border-blue-400 border-t-transparent rounded-full"></div>
                        <p className="text-blue-300 font-medium">Generating questions from PDF (this may take a minute)...</p>
                     </div>
                  </div>
               )}

               {/* Modal Messages */}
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
                  {/* 2x2 Grid Layout */}
                  <div className="grid grid-cols-2 gap-6">
                     {/* Subject Selection */}
                     <div>
                        <label className="block text-white font-medium mb-3">Subject</label>
                        {loadingSubjects ? (
                           <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl px-4 py-4 h-14 flex items-center">
                              <p className="text-white/70">Loading subjects...</p>
                           </div>
                        ) : errorSubjects ? (
                           <div className="backdrop-blur-xl bg-red-500/10 border border-red-400/30 rounded-2xl px-4 py-4 h-14 flex items-center">
                              <p className="text-red-300">{errorSubjects}</p>
                           </div>
                        ) : teacherAssignedSubjects.length === 0 ? (
                           <div className="backdrop-blur-xl bg-yellow-500/10 border border-yellow-400/30 rounded-2xl px-4 py-4 h-14 flex items-center">
                              <p className="text-yellow-300">No subjects assigned to you. Please ask Admin to assign subjects.</p>
                           </div>
                        ) : (
                           <select
                              value={selectedSubjectId}
                              onChange={(e) => setSelectedSubjectId(e.target.value)}
                              required
                              disabled={loadingGenerate}
                              className="w-full h-14 backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl px-4 py-3 text-white focus:outline-none focus:border-purple-400/50 focus:bg-white/15 transition-all disabled:opacity-50"
                           >
                              {teacherAssignedSubjects.map(subject => (
                                 <option key={subject._id} value={subject._id} className="bg-slate-800 text-white">
                                    {subject.name} ({subject.code})
                                 </option>
                              ))}
                           </select>
                        )}
                     </div>

                     {/* Module Name */}
                     <div>
                        <label className="block text-white font-medium mb-3">Module Name</label>
                        <input
                           type="text"
                           value={moduleName}
                           onChange={(e) => setModuleName(e.target.value)}
                           required
                           disabled={loadingGenerate}
                           placeholder="Enter module name"
                           className="w-full h-14 backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl px-4 py-3 text-white placeholder-white/50 focus:outline-none focus:border-purple-400/50 focus:bg-white/15 transition-all disabled:opacity-50"
                        />
                     </div>

                     {/* Number of Questions */}
                     <div>
                        <label className="block text-white font-medium mb-3">Number of Questions</label>
                        <input
                           type="number"
                           value={numberOfQuestions}
                           onChange={(e) => setNumberOfQuestions(Number(e.target.value))}
                           required
                           min="1"
                           max="10"
                           disabled={loadingGenerate}
                           className="w-full h-14 backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl px-4 py-3 text-white focus:outline-none focus:border-purple-400/50 focus:bg-white/15 transition-all disabled:opacity-50"
                        />
                     </div>

                     {/* PDF Upload */}
                     <div>
                        <label className="block text-white font-medium mb-3">Upload PDF Notes</label>
                        <div className="relative">
                           <input
                              type="file"
                              accept="application/pdf"
                              onChange={(e) => setPdfFile(e.target.files[0])}
                              required
                              disabled={loadingGenerate}
                              className="w-full h-14 backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl px-4 py-3 text-white file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-medium file:bg-purple-500/20 file:text-purple-300 hover:file:bg-purple-500/30 transition-all disabled:opacity-50 cursor-pointer"
                           />
                           <Upload className="absolute right-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-white/50 pointer-events-none" />
                        </div>
                        {pdfFile && (
                           <div className="mt-3 backdrop-blur-xl bg-green-500/10 border border-green-400/30 rounded-2xl p-3 flex items-center justify-between">
                              <div className="flex items-center text-green-300 text-sm">
                                 <FileText className="w-4 h-4 mr-2" />
                                 <span className="truncate">{pdfFile.name}</span>
                              </div>
                              <button
                                 type="button"
                                 onClick={handleRemovePdf}
                                 disabled={loadingGenerate}
                                 className="ml-2 p-1 hover:bg-red-500/20 rounded-lg transition-all duration-200 disabled:opacity-50 cursor-pointer"
                                 title="Remove PDF"
                              >
                                 <X className="w-4 h-4 text-red-400" />
                              </button>
                           </div>
                        )}
                     </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex justify-end space-x-4 pt-6">
                     <button
                        type="button"
                        onClick={handleClose}
                        disabled={loadingGenerate}
                        className="backdrop-blur-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white px-6 py-3 rounded-2xl font-medium transition-all duration-300 disabled:opacity-50 cursor-pointer"
                     >
                        Cancel
                     </button>
                     <button
                        type="submit"
                        disabled={loadingGenerate || teacherAssignedSubjects.length === 0}
                        className="backdrop-blur-xl bg-gradient-to-r from-purple-500/20 to-blue-500/20 hover:from-purple-500/30 hover:to-blue-500/30 border border-purple-400/30 text-purple-300 px-8 py-3 rounded-2xl font-medium transition-all duration-300 flex items-center space-x-2 disabled:opacity-50 cursor-pointer"
                     >
                        {loadingGenerate ? (
                           <>
                              <div className="animate-spin w-5 h-5 border-2 border-purple-300 border-t-transparent rounded-full"></div>
                              <span>Generating...</span>
                           </>
                        ) : (
                           <>
                              <Brain className="w-5 h-5" />
                              <span>Generate Questions</span>
                           </>
                        )}
                     </button>
                  </div>
               </form>
            </div>
         </div>
      </div>
   );
};

export default CreateQuestionSetModal;
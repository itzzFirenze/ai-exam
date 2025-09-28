import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { getMyExamAttemptDetails, applyForRevaluation } from '../../redux/actions/examActions';
import { REVALUATION_REQUEST_CREATE_RESET } from '../../redux/constants/examConstants';
import { ArrowLeft, FileText, BookOpen, User, Calendar, Clock, Award, CheckCircle, XCircle, AlertTriangle, RotateCcw, Target, HelpCircle } from 'lucide-react';
import RevaluationModal from './RevaluationModal';
import Toast from '../../components/Toast';

const StudentAttemptDetails = () => {
   const dispatch = useDispatch();
   const navigate = useNavigate();
   const { attemptId } = useParams();

   // Toast state
   const [toast, setToast] = useState(null);

   // Modal state
   const [revaluationModal, setRevaluationModal] = useState({
      isOpen: false,
      questionData: null,
      questionIndex: null
   });

   const examAttemptDetails = useSelector((state) => state.examAttemptDetails);
   const { loading, error, attempt } = examAttemptDetails;

   const revaluationRequestCreate = useSelector((state) => state.revaluationRequestCreate);
   const { loading: revalLoading, error: revalError, success: revalSuccess } = revaluationRequestCreate;

   const userLogin = useSelector((state) => state.userLogin);
   const { userInfo } = userLogin;

   useEffect(() => {
      if (!userInfo || userInfo.role !== 'student') {
         navigate('/login');
      } else {
         dispatch(getMyExamAttemptDetails(attemptId));
      }
   }, [dispatch, navigate, userInfo, attemptId]);

   useEffect(() => {
      if (revalSuccess) {
         // Show success toast
         setToast({
            type: 'success',
            title: 'Revaluation Submitted!',
            message: 'Your revaluation request has been submitted successfully!'
         });

         // Close modal
         setRevaluationModal({ isOpen: false, questionData: null, questionIndex: null });

         // Refresh the attempt details to get updated revaluation status
         dispatch(getMyExamAttemptDetails(attemptId));

         // Reset the revaluation state to prevent toast from showing again
         dispatch({ type: REVALUATION_REQUEST_CREATE_RESET });
      }
   }, [revalSuccess, dispatch, attemptId]);

   // Cleanup when component unmounts
   useEffect(() => {
      return () => {
         // Reset revaluation state when leaving the page
         dispatch({ type: REVALUATION_REQUEST_CREATE_RESET });
      };
   }, [dispatch]);

   useEffect(() => {
      if (!userInfo || userInfo.role !== 'student') {
         navigate('/login');
      } else {
         // Reset revaluation state when entering the page
         dispatch({ type: REVALUATION_REQUEST_CREATE_RESET });
         dispatch(getMyExamAttemptDetails(attemptId));
      }
   }, [dispatch, navigate, userInfo, attemptId]);

   useEffect(() => {
      if (revalError) {
         setToast({
            type: 'error',
            title: 'Revaluation Failed',
            message: `Error submitting revaluation: ${revalError}`
         });
      }
   }, [revalError]);

   useEffect(() => {
      if (error) {
         setToast({
            type: 'error',
            title: 'Loading Failed',
            message: `Error loading exam details: ${error}`
         });
      }
   }, [error]);

   // Auto-hide toast after 5 seconds
   useEffect(() => {
      if (toast) {
         const timer = setTimeout(() => setToast(null), 3000);
         return () => clearTimeout(timer);
      }
   }, [toast]);

   const handleCloseToast = () => {
      setToast(null);
   };

   // Reset state when component unmounts to prevent stale toasts
   useEffect(() => {
      return () => {
         setToast(null);
      };
   }, []);

   const openRevaluationModal = (questionData, index) => {
      setRevaluationModal({
         isOpen: true,
         questionData,
         questionIndex: index
      });
   };

   const closeRevaluationModal = () => {
      setRevaluationModal({
         isOpen: false,
         questionData: null,
         questionIndex: null
      });
   };

   const handleRevaluationSubmit = (description) => {
      if (revaluationModal.questionData) {
         dispatch(applyForRevaluation(attemptId, {
            questionInAttemptId: revaluationModal.questionData.question._id,
            requestDescription: description
         }));
      }
   };

   // Helper function to check if revaluation has been applied for a question
   const hasRevaluationBeenApplied = (questionId) => {
      if (!attempt?.revaluations) return false;
      return Object.hasOwn(attempt.revaluations, questionId);
   };

   const hasValidAnswer = (studentSelectedOption) => {
      return studentSelectedOption &&
         studentSelectedOption.trim() !== '' &&
         studentSelectedOption !== '[No Answer]';
   };

   // Helper function to get revaluation status for a question
   const getRevaluationStatus = (questionId) => {
      if (!attempt?.revaluations || !attempt.revaluations[questionId]) return null;
      return attempt.revaluations[questionId].status;
   };

   // Helper function to get revaluation status color and text
   const getRevaluationStatusDisplay = (status) => {
      switch (status) {
         case 'pending':
            return {
               color: 'text-yellow-300 bg-yellow-500/20 border-yellow-400/30',
               text: 'Pending Review',
               icon: <Clock className="w-4 h-4" />
            };
         case 'approved':
            return {
               color: 'text-green-300 bg-green-500/20 border-green-400/30',
               text: 'Approved',
               icon: <CheckCircle className="w-4 h-4" />
            };
         case 'rejected':
            return {
               color: 'text-red-300 bg-red-500/20 border-red-400/30',
               text: 'Rejected',
               icon: <XCircle className="w-4 h-4" />
            };
         default:
            return null;
      }
   };

   const calculateGradePercentage = (score, totalMarks) => {
      if (!totalMarks || totalMarks === 0) return 0;
      return Math.round((score / totalMarks) * 100);
   };

   const getGradeColor = (percentage) => {
      if (percentage >= 90) return 'text-green-300 bg-green-500/20 border-green-400/30';
      if (percentage >= 75) return 'text-blue-300 bg-blue-500/20 border-blue-400/30';
      if (percentage >= 60) return 'text-yellow-300 bg-yellow-500/20 border-yellow-400/30';
      return 'text-red-300 bg-red-500/20 border-red-400/30';
   };

   const getGradeLetter = (percentage) => {
      if (percentage >= 90) return 'A+';
      if (percentage >= 85) return 'A';
      if (percentage >= 80) return 'A-';
      if (percentage >= 75) return 'B+';
      if (percentage >= 70) return 'B';
      if (percentage >= 65) return 'B-';
      if (percentage >= 60) return 'C+';
      if (percentage >= 55) return 'C';
      if (percentage >= 50) return 'C-';
      return 'F';
   };

   if (loading) {
      return (
         <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 py-36 px-6 font-inter">
            <div className="max-w-6xl mx-auto">
               <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-3xl p-8">
                  <div className="flex items-center justify-center space-x-3">
                     <div className="animate-spin w-8 h-8 border-2 border-purple-400 border-t-transparent rounded-full"></div>
                     <p className="text-white text-lg">Loading exam results...</p>
                  </div>
               </div>
            </div>
         </div>
      );
   }

   if (error) {
      return (
         <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 py-36 px-6 font-inter">
            <div className="max-w-6xl mx-auto">
               <div className="backdrop-blur-2xl bg-red-500/10 border border-red-400/30 rounded-3xl p-8">
                  <div className="flex items-center space-x-3">
                     <AlertTriangle className="w-6 h-6 text-red-400" />
                     <div>
                        <p className="text-red-300 font-semibold">Error</p>
                        <p className="text-red-200">{error}</p>
                     </div>
                  </div>
               </div>
            </div>
         </div>
      );
   }

   if (!attempt || !attempt._id) {
      return (
         <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 py-36 px-6 font-inter">
            <div className="max-w-6xl mx-auto">
               <div className="backdrop-blur-2xl bg-yellow-500/10 border border-yellow-400/30 rounded-3xl p-8">
                  <div className="flex items-center space-x-3">
                     <HelpCircle className="w-6 h-6 text-yellow-400" />
                     <div>
                        <p className="text-yellow-300 font-semibold">Information</p>
                        <p className="text-yellow-200">Attempt details not found or could not be loaded.</p>
                     </div>
                  </div>
               </div>
            </div>
         </div>
      );
   }

   const percentage = calculateGradePercentage(attempt.totalScore, attempt.exam?.totalMarks);
   const gradeColor = getGradeColor(percentage);
   const gradeLetter = getGradeLetter(percentage);
   const duration = attempt.startTime && attempt.endTime
      ? Math.round((new Date(attempt.endTime) - new Date(attempt.startTime)) / (1000 * 60))
      : null;

   const correctAnswers = attempt.answers ? attempt.answers.filter(ans => ans.isCorrect).length : 0;
   const totalQuestions = attempt.answers ? attempt.answers.length : 0;

   return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 py-36 px-6 font-inter">
         <div className="max-w-6xl mx-auto space-y-8">
            {/* Header Section */}
            <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-3xl p-8">
               <div className="flex flex-col md:flex-row items-start md:items-center justify-between">
                  <div className="flex items-center space-x-4">
                     <Link
                        to="/student/dashboard/my-results"
                        className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-3 hover:bg-white/15 transition-all duration-300"
                     >
                        <ArrowLeft className="w-6 h-6 text-white" />
                     </Link>
                     <div>
                        <h1 className="text-4xl md:text-4xl font-bold text-white mb-2">
                           Exam Result Details
                        </h1>
                        <p className="text-white/70">{attempt.exam?.title || 'N/A'}</p>
                     </div>
                  </div>
                  {attempt.isReevaluated && (
                     <div className="mt-6 md:mt-0">
                        <div className="backdrop-blur-xl bg-yellow-500/20 border border-yellow-400/30 rounded-2xl px-4 py-2 flex items-center space-x-2">
                           <RotateCcw className="w-4 h-4 text-yellow-300" />
                           <span className="text-yellow-300 font-medium">Re-evaluated</span>
                        </div>
                     </div>
                  )}
               </div>
            </div>

            {/* Compact Summary Card */}
            <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
               <div className="p-4 border-b border-white/10">
                  <div className="flex items-center space-x-2">
                     <div className="backdrop-blur-xl bg-gradient-to-r from-purple-500/20 to-blue-500/20 border border-purple-400/30 rounded-xl p-2">
                        <Target className="w-4 h-4 text-purple-300" />
                     </div>
                     <h2 className="text-lg font-semibold text-white">Exam Summary</h2>
                  </div>
               </div>

               <div className="p-4">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                     <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-xl p-3">
                        <div className="flex items-center space-x-2 mb-1">
                           <BookOpen className="w-3 h-3 text-blue-300" />
                           <p className="text-white/70 text-xs font-medium">Subject</p>
                        </div>
                        <p className="text-white text-sm font-medium">
                           {attempt.exam?.subject?.name} ({attempt.exam?.subject?.code})
                        </p>
                     </div>

                     <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-xl p-3">
                        <div className="flex items-center space-x-2 mb-1">
                           <User className="w-3 h-3 text-green-300" />
                           <p className="text-white/70 text-xs font-medium">Instructor</p>
                        </div>
                        <p className="text-white text-sm font-medium">
                           {attempt.teacher?.firstName} {attempt.teacher?.lastName}
                        </p>
                     </div>

                     <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-xl p-3">
                        <div className="flex items-center space-x-2 mb-1">
                           <Calendar className="w-3 h-3 text-purple-300" />
                           <p className="text-white/70 text-xs font-medium">Date</p>
                        </div>
                        <p className="text-white text-sm font-medium">
                           {new Date(attempt.endTime).toLocaleDateString()}
                        </p>
                     </div>

                     {duration !== null && duration !== undefined && (
                        <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-xl p-3">
                           <div className="flex items-center space-x-2 mb-1">
                              <Clock className="w-3 h-3 text-yellow-300" />
                              <p className="text-white/70 text-xs font-medium">Duration</p>
                           </div>
                           <p className="text-white text-sm font-medium">
                              {duration < 1 ? "< 1 min" : `${Math.round(duration)} minutes`}
                           </p>
                        </div>
                     )}
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                     <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-xl p-3">
                        <div className="flex items-center space-x-2 mb-1">
                           <Award className="w-3 h-3 text-purple-300" />
                           <p className="text-white/70 text-xs font-medium">Score</p>
                        </div>
                        <p className="text-white text-sm font-semibold">
                           {attempt.totalScore} / {attempt.exam?.totalMarks || 'N/A'}
                        </p>
                     </div>

                     <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-xl p-3">
                        <div className="flex items-center space-x-2 mb-1">
                           <Award className="w-3 h-3 text-blue-300" />
                           <p className="text-white/70 text-xs font-medium">Grade</p>
                        </div>
                        <div className={`inline-flex items-center space-x-1 px-2 py-1 rounded-md border text-xs font-medium ${gradeColor}`}>
                           <span>{gradeLetter}</span>
                           <span>({percentage}%)</span>
                        </div>
                     </div>

                     <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-xl p-3">
                        <div className="flex items-center space-x-2 mb-1">
                           <CheckCircle className="w-3 h-3 text-green-300" />
                           <p className="text-white/70 text-xs font-medium">Correct</p>
                        </div>
                        <p className="text-green-300 text-sm font-semibold">{correctAnswers} / {totalQuestions}</p>
                     </div>

                     <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-xl p-3">
                        <div className="flex items-center space-x-2 mb-1">
                           <Target className="w-3 h-3 text-purple-300" />
                           <p className="text-white/70 text-xs font-medium">Accuracy</p>
                        </div>
                        <p className="text-purple-300 text-sm font-semibold">
                           {totalQuestions > 0 ? Math.round((correctAnswers / totalQuestions) * 100) : 0}%
                        </p>
                     </div>
                  </div>
               </div>
            </div>

            {/* Detailed Answers */}
            <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-3xl overflow-hidden">
               <div className="p-6 border-b border-white/10">
                  <div className="flex items-center space-x-3">
                     <div className="backdrop-blur-xl bg-gradient-to-r from-blue-500/20 to-cyan-500/20 border border-blue-400/30 rounded-2xl p-3">
                        <FileText className="w-6 h-6 text-blue-300" />
                     </div>
                     <h2 className="text-2xl font-bold text-white">Detailed Answers</h2>
                  </div>
               </div>

               <div className="p-4">
                  {attempt.answers && attempt.answers.length > 0 ? (
                     <div className="space-y-6">
                        {attempt.answers.map((ans, index) => {
                           const questionId = ans.question._id;
                           const revaluationApplied = hasRevaluationBeenApplied(questionId);
                           const revaluationStatus = getRevaluationStatus(questionId);
                           const statusDisplay = revaluationStatus ? getRevaluationStatusDisplay(revaluationStatus) : null;

                           return (
                              <div
                                 key={questionId}
                                 className={`backdrop-blur-xl border rounded-2xl p-6 ${ans.isCorrect
                                    ? 'bg-green-500/10 border-green-400/30'
                                    : 'bg-red-500/10 border-red-400/30'
                                    }`}
                              >
                                 <div className="flex items-start justify-between mb-4">
                                    <div className="flex items-center space-x-3">
                                       <div className={`backdrop-blur-xl border rounded-xl p-2 ${ans.isCorrect
                                          ? 'bg-green-500/20 border-green-400/30'
                                          : 'bg-red-500/20 border-red-400/30'
                                          }`}>
                                          {ans.isCorrect ? (
                                             <CheckCircle className="w-5 h-5 text-green-300" />
                                          ) : (
                                             <XCircle className="w-5 h-5 text-red-300" />
                                          )}
                                       </div>
                                       <h3 className="text-xl font-semibold text-white">
                                          Question {index + 1}
                                       </h3>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                       <div className={`px-3 py-1 rounded-full border text-sm font-medium ${ans.isCorrect
                                          ? 'bg-green-500/20 border-green-400/30 text-green-300'
                                          : 'bg-red-500/20 border-red-400/30 text-red-300'
                                          }`}>
                                          {ans.isCorrect ? 'Correct' : 'Incorrect'}
                                       </div>
                                       {/* Show revaluation status badge if applicable */}
                                       {statusDisplay && (
                                          <div className={`px-3 py-1 rounded-full border text-sm font-medium flex items-center space-x-1 ${statusDisplay.color}`}>
                                             {statusDisplay.icon}
                                             <span>{statusDisplay.text}</span>
                                          </div>
                                       )}
                                    </div>
                                 </div>

                                 <div className="mb-4">
                                    <p className="text-white text-lg leading-relaxed">
                                       {ans.question?.text || 'N/A'}
                                    </p>
                                 </div>

                                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                    <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-xl p-4">
                                       <p className="text-white/80 text-sm font-medium mb-2">Your Answer:</p>
                                       <p className={`font-semibold ${ans.isCorrect ? 'text-green-300' : 'text-red-300'
                                          }`}>
                                          {ans.studentSelectedOption || '[No Answer]'}
                                       </p>
                                    </div>
                                    <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-xl p-4">
                                       <p className="text-white/80 text-sm font-medium mb-2">Correct Answer:</p>
                                       <p className="text-blue-300 font-semibold">
                                          {ans.question?.correctAnswer || 'N/A'}
                                       </p>
                                    </div>
                                 </div>

                                 {!ans.isCorrect && (
                                    <div className="flex justify-end">
                                       <button
                                          onClick={() => openRevaluationModal(ans, index + 1)}
                                          disabled={revalLoading || revaluationApplied || !hasValidAnswer(ans.studentSelectedOption)}
                                          className={`w-full sm:w-auto backdrop-blur-xl border px-6 py-3 rounded-xl font-medium transition-all duration-300 flex items-center space-x-2 ${revaluationApplied || !hasValidAnswer(ans.studentSelectedOption)
                                             ? 'bg-gray-500/20 border-gray-400/30 text-gray-400 cursor-not-allowed hover:cursor-not-allowed'
                                             : 'bg-yellow-500/20 hover:bg-yellow-500/30 disabled:bg-yellow-500/10 border-yellow-400/30 disabled:border-yellow-400/20 text-yellow-300 disabled:text-yellow-400/50 disabled:cursor-not-allowed cursor-pointer hover:cursor-pointer'
                                             }`}
                                       >
                                          <RotateCcw className="w-4 h-4" />
                                          <span>
                                             {revaluationApplied
                                                ? 'Revaluation Applied'
                                                : !hasValidAnswer(ans.studentSelectedOption)
                                                   ? 'No Answer to Revaluate'
                                                   : 'Apply for Revaluation'
                                             }
                                          </span>
                                       </button>
                                    </div>
                                 )}
                              </div>
                           );
                        })}
                     </div>
                  ) : (
                     <div className="text-center py-8">
                        <HelpCircle className="w-16 h-16 text-white/30 mx-auto mb-4" />
                        <p className="text-white/70 text-lg">No detailed answers available for this attempt.</p>
                     </div>
                  )}
               </div>
            </div>

            {/* Loading Overlay for Revaluation */}
            {revalLoading && (
               <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-2xl p-6">
                  <div className="flex items-center justify-center space-x-3">
                     <div className="animate-spin w-6 h-6 border-2 border-yellow-400 border-t-transparent rounded-full"></div>
                     <p className="text-white text-lg">Processing revaluation request...</p>
                  </div>
               </div>
            )}
         </div>

         {/* Toast Notification */}
         {toast && (
            <Toast
               type={toast.type}
               title={toast.title}
               message={toast.message}
               onClose={handleCloseToast}
            />
         )}

         {/* Revaluation Modal */}
         <RevaluationModal
            isOpen={revaluationModal.isOpen}
            onClose={closeRevaluationModal}
            onSubmit={handleRevaluationSubmit}
            loading={revalLoading}
            questionNumber={revaluationModal.questionIndex}
            questionText={revaluationModal.questionData?.question?.text}
            studentAnswer={revaluationModal.questionData?.studentSelectedOption}
            correctAnswer={revaluationModal.questionData?.question?.correctAnswer}
         />
      </div>
   );
};

export default StudentAttemptDetails;
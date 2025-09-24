import React, { useEffect, useState, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, AlertTriangle } from 'lucide-react';
import {
   getExamDetailsForStudent,
   submitExamAttempt,
} from '../../redux/actions/examActions';
import {
   EXAM_DETAILS_RESET,
   EXAM_ATTEMPT_CREATE_RESET
} from '../../redux/constants/examConstants';
import ExamPreview from './ExamPreview';
import ExamInterface from './ExamInterface';
import FullscreenWarningModal from './FullScreenWarningModal';
import ExamSuccessModal from './ExamSuccessModal';

const StudentTakeExam = () => {
   const dispatch = useDispatch();
   const navigate = useNavigate();
   const { id: examId } = useParams();

   const examDetails = useSelector((state) => state.examDetails);
   const { loading, error, exam } = examDetails;

   const examAttemptCreate = useSelector((state) => state.examAttemptCreate);
   const { loading: submitLoading, error: submitError, success: submitSuccess, attemptInfo: submissionResult } = examAttemptCreate;

   const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
   const [studentAnswers, setStudentAnswers] = useState({});
   const [examStarted, setExamStarted] = useState(false);
   const [timerExpired, setTimerExpired] = useState(false);
   const [examStartTime, setExamStartTime] = useState(null);
   const [shuffledQuestions, setShuffledQuestions] = useState([]);
   const [fullScreenExited, setFullScreenExited] = useState(false);
   const [showFullscreenWarning, setShowFullscreenWarning] = useState(false);
   const [showSuccessModal, setShowSuccessModal] = useState(false);
   const startTimeRef = useRef(null);
   const warningCountRef = useRef(0);

   // Add this function after your useState declarations and before your useEffects
   const enterFullscreen = () => {
      const element = document.documentElement;
      if (element.requestFullscreen) {
         element.requestFullscreen();
      } else if (element.mozRequestFullScreen) {
         element.mozRequestFullScreen();
      } else if (element.webkitRequestFullscreen) {
         element.webkitRequestFullscreen();
      } else if (element.msRequestFullscreen) {
         element.msRequestFullscreen();
      }
   };

   // Shuffle array function
   const shuffleArray = (array) => {
      const shuffled = [...array];
      for (let i = shuffled.length - 1; i > 0; i--) {
         const j = Math.floor(Math.random() * (i + 1));
         [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      return shuffled;
   };

   // Shuffle questions and their options when exam starts
   const shuffleQuestionsAndOptions = (questions) => {
      const shuffledQuestions = shuffleArray(questions).map(question => {
         if (question.options && question.options.length > 0) {
            return {
               ...question,
               options: shuffleArray(question.options)
            };
         }
         return question;
      });
      return shuffledQuestions;
   };

   // Monitor fullscreen changes
   useEffect(() => {
      const handleFullscreenChange = () => {
         if (examStarted && !document.fullscreenElement && !timerExpired && !submitSuccess) {
            warningCountRef.current += 1;
            setFullScreenExited(true);

            if (warningCountRef.current >= 3) {
               handleAutoSubmit();
            } else {
               setShowFullscreenWarning(true);
            }
         } else if (document.fullscreenElement) {
            setFullScreenExited(false);
         }
      };

      document.addEventListener('fullscreenchange', handleFullscreenChange);
      document.addEventListener('mozfullscreenchange', handleFullscreenChange);
      document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
      document.addEventListener('msfullscreenchange', handleFullscreenChange);
      return () => {
         document.removeEventListener('fullscreenchange', handleFullscreenChange);
         document.removeEventListener('mozfullscreenchange', handleFullscreenChange);
         document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
         document.removeEventListener('msfullscreenchange', handleFullscreenChange);
      };
   }, [examStarted, timerExpired, submitSuccess]);

   // Auto-submit function
   const handleAutoSubmit = () => {
      if (!timerExpired && exam && exam.questions) {
         setTimerExpired(true);
         const formattedAnswers = shuffledQuestions.map(q => ({
            questionId: q._id,
            studentSelectedOption: studentAnswers[q._id] || null,
         }));
         dispatch(submitExamAttempt(examId, formattedAnswers, startTimeRef.current));
      }
   };

   useEffect(() => {
      if (submitSuccess && submissionResult) {
         // Exit fullscreen when exam is submitted
         if (document.exitFullscreen) {
            document.exitFullscreen().catch(() => { });
         }
         setShowSuccessModal(true);
         // Remove the immediate navigation and dispatch calls from here
      }
   }, [submitSuccess, submissionResult]);

   useEffect(() => {
      if (!submitSuccess && !loading && (!exam || !exam._id || exam._id !== examId)) {
         dispatch(getExamDetailsForStudent(examId));
      }
   }, [dispatch, examId, exam, submitSuccess, loading]);

   // Shuffle questions when exam is loaded
   useEffect(() => {
      if (exam && exam.questions && exam.questions.length > 0 && shuffledQuestions.length === 0) {
         const shuffled = shuffleQuestionsAndOptions(exam.questions);
         setShuffledQuestions(shuffled);
      }
   }, [exam]);

   useEffect(() => {
      if (error) {
         const backendAttemptId = error.response && error.response.data && error.response.data.attemptId;

         if (error.includes('You have already completed this exam.') && backendAttemptId) {
            alert(error);
            navigate(`/student/dashboard/exam-results/${backendAttemptId}`, { replace: true });
         } else if (error.includes('This exam is not yet available.')) {
            alert(error);
            navigate('/student/dashboard/my-exams', { replace: true });
         } else if (error.includes('Access denied.')) {
            alert(error);
            navigate('/student/dashboard', { replace: true });
         }
      }
   }, [error, navigate]);

   const handleOptionChange = (questionId, option) => {
      setStudentAnswers({
         ...studentAnswers,
         [questionId]: option,
      });
   };

   const handleSecurityViolation = () => {
      if (examStarted && !timerExpired && !submitSuccess) {
         warningCountRef.current += 1;
         setFullScreenExited(true);

         if (warningCountRef.current >= 3) {
            handleAutoSubmit();
         } else {
            setShowFullscreenWarning(true);
         }
      }
   };

   const handleSubmitExam = () => {
      const formattedAnswers = shuffledQuestions.map(q => ({
         questionId: q._id,
         studentSelectedOption: studentAnswers[q._id] || null,
      }));
      dispatch(submitExamAttempt(examId, formattedAnswers, startTimeRef.current));
   };

   const handleStartExam = () => {
      setExamStarted(true);
      const startTime = new Date();
      setExamStartTime(startTime);
      startTimeRef.current = startTime.toISOString();

      // Request full screen
      if (document.documentElement.requestFullscreen) {
         document.documentElement.requestFullscreen();
      } else if (document.documentElement.mozRequestFullScreen) {
         document.documentElement.mozRequestFullScreen();
      } else if (document.documentElement.webkitRequestFullscreen) {
         document.documentElement.webkitRequestFullscreen();
      } else if (document.documentElement.msRequestFullscreen) {
         document.documentElement.msRequestFullscreen();
      }
   };

   const handleTimerComplete = () => {
      if (!timerExpired) {
         setTimerExpired(true);
         alert('Time is up! Your exam will be submitted automatically.');
         const formattedAnswers = shuffledQuestions.map(q => ({
            questionId: q._id,
            studentSelectedOption: studentAnswers[q._id] || null,
         }));
         dispatch(submitExamAttempt(examId, formattedAnswers, startTimeRef.current));
      }
   };

   if (loading) {
      return (
         <div className="select-none min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 py-36 px-6 font-inter">
            <div className="max-w-4xl mx-auto">
               <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-3xl p-8">
                  <div className="flex items-center justify-center space-x-3">
                     <div className="animate-spin w-8 h-8 border-2 border-purple-400 border-t-transparent rounded-full"></div>
                     <p className="text-white text-lg">Loading exam...</p>
                  </div>
               </div>
            </div>
         </div>
      );
   }

   if (error && !timerExpired) {
      return (
         <div className="select-none min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 py-36 px-6 font-inter">
            <div className="max-w-4xl mx-auto">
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

   if (!exam || !exam._id) {
      if (!loading) {
         return (
            <div className="select-none min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 py-36 px-6 font-inter">
               <div className="max-w-4xl mx-auto">
                  <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-3xl p-8">
                     <div className="text-center">
                        <p className="text-white text-lg mb-6">Exam details could not be loaded. Please try again from My Exams.</p>
                        <button
                           onClick={() => navigate('/student/dashboard/my-exams')}
                           className="backdrop-blur-xl bg-gradient-to-r from-purple-500/20 to-blue-500/20 hover:from-purple-500/30 hover:to-blue-500/30 border border-purple-400/30 text-purple-300 px-6 py-3 rounded-2xl font-medium transition-all duration-300 flex items-center space-x-2 mx-auto"
                        >
                           <ArrowLeft className="w-4 h-4" />
                           <span>Back to My Exams</span>
                        </button>
                     </div>
                  </div>
               </div>
            </div>
         );
      }
      return (
         <div className="select-none min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 py-36 px-6 font-inter">
            <div className="max-w-4xl mx-auto">
               <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-3xl p-8">
                  <div className="flex items-center justify-center space-x-3">
                     <div className="animate-spin w-8 h-8 border-2 border-purple-400 border-t-transparent rounded-full"></div>
                     <p className="text-white text-lg">Loading exam...</p>
                  </div>
               </div>
            </div>
         </div>
      );
   }

   if (!exam.questions || exam.questions.length === 0) {
      return (
         <div className="select-none min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 py-36 px-6 font-inter">
            <div className="max-w-4xl mx-auto">
               <div className="backdrop-blur-2xl bg-yellow-500/10 border border-yellow-400/30 rounded-3xl p-8">
                  <div className="text-center">
                     <p className="text-white text-lg mb-6">This exam has no questions available. Please contact your instructor.</p>
                     <button
                        onClick={() => navigate('/student/dashboard/my-exams')}
                        className="backdrop-blur-xl bg-gradient-to-r from-purple-500/20 to-blue-500/20 hover:from-purple-500/30 hover:to-blue-500/30 border border-purple-400/30 text-purple-300 px-6 py-3 rounded-2xl font-medium transition-all duration-300 flex items-center space-x-2 mx-auto"
                     >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Back to My Exams</span>
                     </button>
                  </div>
               </div>
            </div>
         </div>
      );
   }

   return (
      <div className="select-none min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 font-inter">
         {!examStarted ? (
            <ExamPreview
               exam={exam}
               onStartExam={handleStartExam}
               onNavigateBack={() => navigate('/student/dashboard/my-exams')}
            />
         ) : (
            <ExamInterface
               exam={exam}
               shuffledQuestions={shuffledQuestions}
               currentQuestionIndex={currentQuestionIndex}
               setCurrentQuestionIndex={setCurrentQuestionIndex}
               studentAnswers={studentAnswers}
               handleOptionChange={handleOptionChange}
               handleSubmitExam={handleSubmitExam}
               submitLoading={submitLoading}
               submitError={submitError}
               timerExpired={timerExpired}
               onTimerComplete={handleTimerComplete}
               examStartTime={examStartTime}
               fullScreenExited={fullScreenExited}
               warningCount={warningCountRef.current}
               onSecurityViolation={handleSecurityViolation}
            />
         )}

         <FullscreenWarningModal
            isOpen={showFullscreenWarning}
            warningCount={warningCountRef.current}
            onConfirm={() => {
               setShowFullscreenWarning(false);
               enterFullscreen();
            }}
         />

         <ExamSuccessModal
            isOpen={showSuccessModal}
            score={submissionResult?.totalScore || 0}
            maxScore={submissionResult?.maxScore || 0}
            onClose={() => {
               setShowSuccessModal(false);
               dispatch({ type: EXAM_ATTEMPT_CREATE_RESET });
               dispatch({ type: EXAM_DETAILS_RESET });
               navigate(`/student/dashboard/exam-results/${submissionResult.attemptId}`, { replace: true });
            }}
         />
      </div>
   );
};

export default StudentTakeExam;
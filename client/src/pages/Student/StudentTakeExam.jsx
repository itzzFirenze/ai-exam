import React, { useEffect, useState, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams, useNavigate } from 'react-router-dom';
import {
   getExamDetailsForStudent,
   submitExamAttempt,
} from '../../redux/actions/examActions';
import {
   EXAM_DETAILS_RESET,
   EXAM_ATTEMPT_CREATE_RESET
} from '../../redux/constants/examConstants';
import Message from '../../components/Message';
import Loader from '../../components/Loader';
import Countdown from 'react-countdown';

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
   const startTimeRef = useRef(null);

   useEffect(() => {
      if (submitSuccess && submissionResult) {
         alert(`Exam Submitted! Your score: ${submissionResult.totalScore}/${submissionResult.maxScore}`);
         // Clean up before navigation
         dispatch({ type: EXAM_ATTEMPT_CREATE_RESET });
         dispatch({ type: EXAM_DETAILS_RESET });
         // Navigate to results page
         navigate(`/student/dashboard/exam-results/${submissionResult.attemptId}`, { replace: true });
         return; // Early return to prevent further execution
      }
   }, [submitSuccess, submissionResult, navigate, dispatch]);

   useEffect(() => {
      // Only fetch exam if we don't have it, we're not in a successful submission state, and not currently loading
      if (!submitSuccess && !loading && (!exam || !exam._id || exam._id !== examId)) {
         dispatch(getExamDetailsForStudent(examId));
      }
   }, [dispatch, examId, exam, submitSuccess, loading]);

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

   const goToNextQuestion = () => {
      if (exam && exam.questions && currentQuestionIndex < exam.questions.length - 1) {
         setCurrentQuestionIndex(currentQuestionIndex + 1);
      }
   };

   const goToPreviousQuestion = () => {
      if (currentQuestionIndex > 0) {
         setCurrentQuestionIndex(currentQuestionIndex - 1);
      }
   };

   const handleSubmitExam = () => {
      if (window.confirm('Are you sure you want to submit the exam? You cannot undo this.')) {
         const formattedAnswers = exam.questions.map(q => ({
            questionId: q._id,
            studentSelectedOption: studentAnswers[q._id] || null,
         }));
         dispatch(submitExamAttempt(examId, formattedAnswers, startTimeRef.current));
      }
   };

   const renderer = ({ hours, minutes, seconds, completed }) => {
      if (completed) {
         if (!timerExpired) {
            setTimerExpired(true);
            alert('Time is up! Your exam will be submitted automatically.');
            const formattedAnswers = exam.questions.map(q => ({
               questionId: q._id,
               studentSelectedOption: studentAnswers[q._id] || null,
            }));
            dispatch(submitExamAttempt(examId, formattedAnswers, startTimeRef.current));
         }
         return <span className="text-danger fw-bold">Time's Up!</span>;
      } else {
         return (
            <span className="fw-bold">
               <i className="fas fa-clock me-2"></i>
               {hours.toString().padStart(2, '0')}:{minutes.toString().padStart(2, '0')}:{seconds.toString().padStart(2, '0')}
            </span>
         );
      }
   };

   const handleStartExam = () => {
      setExamStarted(true);
      startTimeRef.current = new Date().toISOString();
      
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

   if (loading) {
      return <Loader />;
   }

   if (error && !timerExpired) {
      return <Message variant='danger'>{error}</Message>;
   }

   // Fixed: Better null checking for exam and its properties
   if (!exam || !exam._id) {
      if (!loading) {
         return (
            <div className="container py-5">
               <Message variant='info'>
                 <h5>Exam Unavailable</h5>
                 <p>Exam details could not be loaded. Please try again from My Exams.</p>
               </Message>
            </div>
         );
      }
      return <Loader />;
   }

   if (!exam.questions || exam.questions.length === 0) {
      return (
         <div className="container py-5">
            <Message variant='warning'>
              <h5>No Questions Available</h5>
              <p>This exam has no questions available. Please contact your instructor.</p>
              <button 
                className="btn btn-primary mt-2" 
                onClick={() => navigate('/student/dashboard/my-exams')}
              >
                Back to My Exams
              </button>
            </Message>
         </div>
      );
   }

   const currentQuestion = exam.questions[currentQuestionIndex];
   
   if (!currentQuestion) {
      return (
         <div className="container py-5">
            <Message variant='warning'>
              <h5>Question Not Found</h5>
              <p>Question not found at index {currentQuestionIndex}.</p>
              <p>Total questions: {exam.questions?.length || 0}</p>
              <p>Debug info: Check browser console for more details.</p>
              <button 
                className="btn btn-primary mt-2" 
                onClick={() => navigate('/student/dashboard/my-exams')}
              >
                Back to My Exams
              </button>
            </Message>
         </div>
      );
   }

   return (
      <div className="container-fluid">
         {!examStarted ? (
            // Pre-exam details and "Start Exam" button
            <div className="row justify-content-center py-5">
               <div className="col-lg-8">
                  <div className="card shadow-lg border-0">
                     <div className="card-header bg-primary text-white">
                        <h2 className="mb-0">
                           <i className="fas fa-clipboard-list me-2"></i>
                           {exam.title}
                        </h2>
                     </div>
                     <div className="card-body p-4">
                        <div className="row">
                           <div className="col-md-6">
                              <div className="info-item mb-3">
                                 <strong><i className="fas fa-graduation-cap me-2 text-primary"></i>Subject:</strong>
                                 <span className="ms-2">{exam.subject?.name} ({exam.subject?.code})</span>
                              </div>
                              <div className="info-item mb-3">
                                 <strong><i className="fas fa-user-tie me-2 text-primary"></i>Instructor:</strong>
                                 <span className="ms-2">{exam.teacher?.firstName} {exam.teacher?.lastName}</span>
                              </div>
                           </div>
                           <div className="col-md-6">
                              <div className="info-item mb-3">
                                 <strong><i className="fas fa-clock me-2 text-warning"></i>Duration:</strong>
                                 <span className="ms-2 fw-bold text-warning">{exam.duration} minutes</span>
                              </div>
                              <div className="info-item mb-3">
                                 <strong><i className="fas fa-question-circle me-2 text-info"></i>Total Questions:</strong>
                                 <span className="ms-2 fw-bold text-info">{exam.questions.length}</span>
                              </div>
                           </div>
                        </div>
                        
                        {exam.description && (
                           <div className="mt-3">
                              <strong><i className="fas fa-info-circle me-2 text-secondary"></i>Description:</strong>
                              <p className="mt-2 text-muted">{exam.description}</p>
                           </div>
                        )}
                        
                        <div className="text-center mt-4">
                           <button className="btn btn-success btn-lg px-5 py-3" onClick={handleStartExam}>
                              <i className="fas fa-play me-2"></i>
                              Start Exam
                           </button>
                        </div>
                        
                        <div className="alert alert-warning mt-4" role="alert">
                           <i className="fas fa-exclamation-triangle me-2"></i>
                           <strong>Important Instructions:</strong>
                           <ul className="mb-0 mt-2">
                              <li>Once you start the exam, it will go full-screen</li>
                              <li>Do not close the browser or refresh the page</li>
                              <li>Exiting full-screen might trigger warnings or auto-submission</li>
                              <li>Make sure you have a stable internet connection</li>
                           </ul>
                        </div>
                     </div>
                  </div>
               </div>
            </div>
         ) : (
            // Exam taking interface
            <div className="exam-container py-3">
               {/* Header with timer */}
               <div className="card border-0 shadow-sm mb-3">
                  <div className="card-body py-3">
                     <div className="d-flex justify-content-between align-items-center">
                        <h4 className="mb-0 text-primary">
                           <i className="fas fa-clipboard-list me-2"></i>
                           {exam.title}
                        </h4>
                        <div className="badge bg-danger fs-6 p-3">
                           {exam.duration && (
                              <Countdown
                                 date={Date.now() + exam.duration * 60 * 1000}
                                 renderer={renderer}
                                 onComplete={() => setTimerExpired(true)}
                              />
                           )}
                        </div>
                     </div>
                  </div>
               </div>

               {/* Progress bar */}
               <div className="card border-0 shadow-sm mb-3">
                  <div className="card-body py-2">
                     <div className="d-flex justify-content-between align-items-center mb-2">
                        <small className="text-muted">Progress</small>
                        <small className="text-muted">
                           Question {currentQuestionIndex + 1} of {exam.questions.length}
                        </small>
                     </div>
                     <div className="progress" style={{ height: '8px' }}>
                        <div
                           className="progress-bar bg-success"
                           role="progressbar"
                           style={{ width: `${((currentQuestionIndex + 1) / exam.questions.length) * 100}%` }}
                           aria-valuenow={currentQuestionIndex + 1}
                           aria-valuemin="0"
                           aria-valuemax={exam.questions.length}
                        ></div>
                     </div>
                  </div>
               </div>

               {/* Question Card */}
               <div className="card border-0 shadow-sm mb-4">
                  <div className="card-header bg-light">
                     <h5 className="mb-0">
                        <i className="fas fa-question me-2 text-primary"></i>
                        Question {currentQuestionIndex + 1}
                     </h5>
                  </div>
                  <div className="card-body p-4">
                     <p className="lead mb-4">{currentQuestion.text}</p>

                     {/* Show MCQ options if questionType is 'MCQ' OR if questionType is empty but options exist */}
                     {((currentQuestion.questionType === 'MCQ' || !currentQuestion.questionType) && currentQuestion.options && currentQuestion.options.length > 0) && (
                        <div className="options">
                           {currentQuestion.options.map((option, idx) => (
                              <div className="form-check mb-3" key={idx}>
                                 <input
                                    className="form-check-input"
                                    type="radio"
                                    name={`question-${currentQuestion._id}`}
                                    id={`option-${currentQuestion._id}-${idx}`}
                                    value={option}
                                    checked={studentAnswers[currentQuestion._id] === option}
                                    onChange={() => handleOptionChange(currentQuestion._id, option)}
                                    disabled={submitLoading || timerExpired}
                                 />
                                 <label 
                                    className="form-check-label fs-6" 
                                    htmlFor={`option-${currentQuestion._id}-${idx}`}
                                 >
                                    <span className="fw-medium me-2">({String.fromCharCode(65 + idx)})</span>
                                    {option}
                                 </label>
                              </div>
                           ))}
                        </div>
                     )}

                     {/* Show message if no options */}
                     {(!currentQuestion.options || currentQuestion.options.length === 0) && (
                        <div className="alert alert-warning">
                           <strong>No options available for this question.</strong>
                        </div>
                     )}

                     {/* Show message for unsupported question types (but only if questionType is explicitly set to something other than MCQ) */}
                     {currentQuestion.questionType && currentQuestion.questionType !== 'MCQ' && (
                        <div className="alert alert-info">
                           <strong>Question type "{currentQuestion.questionType}" is not supported yet.</strong>
                        </div>
                     )}
                  </div>
               </div>

               {/* Navigation */}
               <div className="card border-0 shadow-sm">
                  <div className="card-body py-3">
                     <div className="d-flex justify-content-between">
                        <button
                           className="btn btn-outline-secondary"
                           onClick={goToPreviousQuestion}
                           disabled={currentQuestionIndex === 0 || submitLoading || timerExpired}
                        >
                           <i className="fas fa-chevron-left me-2"></i>
                           Previous
                        </button>
                        
                        <div className="d-flex gap-2">
                           {currentQuestionIndex < exam.questions.length - 1 ? (
                              <button
                                 className="btn btn-primary"
                                 onClick={goToNextQuestion}
                                 disabled={submitLoading || timerExpired}
                              >
                                 Next
                                 <i className="fas fa-chevron-right ms-2"></i>
                              </button>
                           ) : (
                              <button
                                 className="btn btn-success"
                                 onClick={handleSubmitExam}
                                 disabled={submitLoading || timerExpired}
                              >
                                 {submitLoading ? (
                                    <>
                                       <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                                       Submitting...
                                    </>
                                 ) : (
                                    <>
                                       <i className="fas fa-check me-2"></i>
                                       Submit Exam
                                    </>
                                 )}
                              </button>
                           )}
                        </div>
                     </div>
                  </div>
               </div>

               {/* Submission status messages */}
               {submitLoading && (
                  <div className="text-center mt-3">
                     <Loader />
                  </div>
               )}
               {submitError && (
                  <div className="mt-3">
                     <Message variant='danger'>{submitError}</Message>
                  </div>
               )}
            </div>
         )}
      </div>
   );
};

export default StudentTakeExam;
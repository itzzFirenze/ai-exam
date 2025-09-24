import React, { useState, useEffect } from 'react';
import { Clock, HelpCircle, AlertTriangle, ChevronLeft, ChevronRight, Check, X } from 'lucide-react';
import SubmitExamModal from './SubmitExamModal';

const ExamInterface = ({
   exam,
   shuffledQuestions,
   currentQuestionIndex,
   setCurrentQuestionIndex,
   studentAnswers,
   handleOptionChange,
   handleSubmitExam,
   submitLoading,
   submitError,
   timerExpired,
   onTimerComplete,
   fullScreenExited,
   warningCount,
   onSecurityViolation
}) => {
   const [showSubmitModal, setShowSubmitModal] = useState(false);
   const [timeRemaining, setTimeRemaining] = useState(0);

   const currentQuestion = shuffledQuestions[currentQuestionIndex];

   useEffect(() => {
      if (exam.scheduledDate && exam.duration) {
         const updateTimer = () => {
            const now = new Date().getTime();
            const examStartTime = new Date(exam.scheduledDate).getTime();
            const examEndTime = examStartTime + (exam.duration * 60 * 1000);
            const remaining = examEndTime - now;

            if (remaining <= 0) {
               setTimeRemaining(0);
               onTimerComplete();
            } else {
               setTimeRemaining(remaining);
            }
         };

         updateTimer();
         const interval = setInterval(updateTimer, 1000);

         return () => clearInterval(interval);
      }
   }, [exam.scheduledDate, exam.duration, onTimerComplete]);

   useEffect(() => {
      // Detect when user tries to switch tabs or applications
      const handleVisibilityChange = () => {
         if (document.hidden && !timerExpired && !submitLoading) {
            // Trigger the same warning system as fullscreen exit
            // You'll need to call the parent's fullscreen warning handler
            // This assumes there's a way to trigger the fullscreen warning from parent
         }
      };

      // Add screenshot prevention
      const handleKeyDown = (e) => {
         // Block common keyboard shortcuts that can be blocked
         if (!timerExpired && !submitLoading) {
            // Only detect Alt+Tab and Windows+Tab combinations, not Tab alone
            if ((e.altKey && e.key === 'Tab') ||
               (e.metaKey && e.key === 'Tab')) { // Windows/Cmd + Tab
               e.preventDefault();
               e.stopPropagation();

               // Trigger fullscreen warning
               if (onSecurityViolation) {
                  onSecurityViolation();
               }
               return false;
            }

            // Block screenshot shortcuts and other suspicious shortcuts
            if ((e.ctrlKey && e.shiftKey && e.key === 'I') || // Dev tools
               (e.ctrlKey && e.shiftKey && e.key === 'J') || // Dev tools
               e.key === 'F12' || // Dev tools
               (e.ctrlKey && e.key === 'u') || // View source
               (e.ctrlKey && e.key === 'U') || // View source
               e.key === 'PrintScreen' || // Print Screen
               (e.altKey && e.key === 'PrintScreen') || // Alt + Print Screen
               (e.ctrlKey && e.key === 'PrintScreen') || // Ctrl + Print Screen
               (e.shiftKey && e.key === 'PrintScreen') || // Shift + Print Screen
               (e.metaKey && e.shiftKey && e.key === '3') || // Mac screenshot (Cmd+Shift+3)
               (e.metaKey && e.shiftKey && e.key === '4') || // Mac screenshot (Cmd+Shift+4)
               (e.metaKey && e.shiftKey && e.key === '5') || // Mac screenshot (Cmd+Shift+5)
               (e.ctrlKey && e.key === 'p') || // Print
               (e.ctrlKey && e.key === 'P')) { // Print
               e.preventDefault();
               e.stopPropagation();

               // Trigger security violation for screenshot attempts
               if (onSecurityViolation) {
                  onSecurityViolation();
               }
               return false;
            }
         }
      };

      // Add context menu blocking (right-click)
      const handleContextMenu = (e) => {
         if (!timerExpired && !submitLoading) {
            e.preventDefault();
            e.stopPropagation();
            return false;
         }
      };

      // Add drag prevention
      const handleDragStart = (e) => {
         if (!timerExpired && !submitLoading) {
            e.preventDefault();
            return false;
         }
      };

      // Add selection prevention
      const handleSelectStart = (e) => {
         if (!timerExpired && !submitLoading) {
            e.preventDefault();
            return false;
         }
      };

      const handleBlur = () => {
         if (!timerExpired && !submitLoading) {
            // Trigger fullscreen warning when window loses focus
            if (onSecurityViolation) {
               onSecurityViolation();
            }
         }
      };

      document.addEventListener('visibilitychange', handleVisibilityChange);
      document.addEventListener('keydown', handleKeyDown, true);
      document.addEventListener('contextmenu', handleContextMenu, true);
      document.addEventListener('dragstart', handleDragStart, true);
      document.addEventListener('selectstart', handleSelectStart, true);
      window.addEventListener('blur', handleBlur);

      return () => {
         document.removeEventListener('visibilitychange', handleVisibilityChange);
         document.removeEventListener('keydown', handleKeyDown, true);
         document.removeEventListener('contextmenu', handleContextMenu, true);
         document.removeEventListener('dragstart', handleDragStart, true);
         document.removeEventListener('selectstart', handleSelectStart, true);
         window.removeEventListener('blur', handleBlur);
      };
   }, [timerExpired, submitLoading, onSecurityViolation]);

   const formatTime = (milliseconds) => {
      const totalSeconds = Math.floor(milliseconds / 1000);
      const hours = Math.floor(totalSeconds / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      const seconds = totalSeconds % 60;

      return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
   };

   const getAnsweredCount = () => {
      return Object.keys(studentAnswers).filter(key =>
         studentAnswers[key] &&
         studentAnswers[key].toString().trim() !== ''
      ).length;
   };

   const getProgressPercentage = () => {
      return Math.round((getAnsweredCount() / shuffledQuestions.length) * 100);
   };

   const goToNextQuestion = () => {
      if (currentQuestionIndex < shuffledQuestions.length - 1) {
         setCurrentQuestionIndex(currentQuestionIndex + 1);
      }
   };

   const goToPreviousQuestion = () => {
      if (currentQuestionIndex > 0) {
         setCurrentQuestionIndex(currentQuestionIndex - 1);
      }
   };

   const handleSubmitClick = () => {
      setShowSubmitModal(true);
   };

   const handleConfirmSubmit = () => {
      setShowSubmitModal(false);
      handleSubmitExam();
   };

   if (!currentQuestion) {
      return (
         <div className="min-h-screen py-36 px-6">
            <div className="max-w-4xl mx-auto">
               <div className="backdrop-blur-2xl bg-yellow-500/10 border border-yellow-400/30 rounded-3xl p-8">
                  <div className="text-center">
                     <HelpCircle className="w-16 h-16 text-yellow-300/50 mx-auto mb-6" />
                     <h3 className="text-2xl font-bold text-white mb-4">Question Not Found</h3>
                     <p className="text-white/70 text-lg mb-2">Question not found at index {currentQuestionIndex}.</p>
                     <p className="text-white/70 text-lg mb-2">Total questions: {shuffledQuestions?.length || 0}</p>
                  </div>
               </div>
            </div>
         </div>
      );
   }

   return (
      <>
         <div className="min-h-screen py-4 px-4 select-none" style={{
            userSelect: 'none',
            WebkitUserSelect: 'none',
            MozUserSelect: 'none',
            msUserSelect: 'none',
            WebkitTouchCallout: 'none',
            WebkitUserDrag: 'none',
            KhtmlUserSelect: 'none'
         }}>
            <div className="max-w-6xl mx-auto space-y-4">
               {/* Top Bar with Timer, Progress and Question Navigation */}
               <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-3xl">
                  <div className="p-4">
                     <div className="flex flex-col lg:flex-row items-center justify-between space-y-4 lg:space-y-0 lg:space-x-6">
                        {/* Timer and Progress - Mobile: Same row, Desktop: Original layout */}
                        <div className="flex lg:contents items-center justify-between w-full lg:w-auto space-x-4 lg:space-x-6">
                           {/* Timer */}
                           <div className={`backdrop-blur-xl border rounded-2xl px-4 py-3 w-32 flex-shrink-0 ${timeRemaining < 600000 ? 'bg-red-500/20 border-red-400/30' : 'bg-blue-500/20 border-blue-400/30'
                              }`}>
                              <div className="flex items-center justify-center space-x-2">
                                 <Clock className={`w-4 h-4 ${timeRemaining < 600000 ? 'text-red-300' : 'text-blue-300'}`} />
                                 <span className={`font-bold w-20 ${timeRemaining < 600000 ? 'text-red-300' : 'text-blue-300'} font-mono`}>
                                    {formatTime(timeRemaining)}
                                 </span>
                              </div>
                           </div>

                           {/* Progress */}
                           <div className="flex-1 min-w-0 max-w-md">
                              <div className="flex justify-between items-center mb-2">
                                 <span className="text-white/80 text-sm font-medium">Progress</span>
                                 <span className="text-white/80 text-sm font-medium">
                                    {getAnsweredCount()}/{shuffledQuestions.length}
                                 </span>
                              </div>
                              <div className="backdrop-blur-xl bg-white/10 rounded-full h-2 overflow-hidden">
                                 <div
                                    className="bg-gradient-to-r from-green-500 to-emerald-500 h-full transition-all duration-500 ease-out"
                                    style={{ width: `${getProgressPercentage()}%` }}
                                 ></div>
                              </div>
                           </div>
                        </div>

                        {/* Question Navigation */}
                        <div className="flex items-center space-x-2 overflow-x-auto">
                           {shuffledQuestions.map((_, idx) => (
                              <button
                                 key={idx}
                                 onClick={() => setCurrentQuestionIndex(idx)}
                                 disabled={submitLoading || timerExpired}
                                 className={`min-w-8 h-8 rounded-xl font-medium text-xs transition-all duration-300 flex items-center justify-center flex-shrink-0 ${idx === currentQuestionIndex
                                    ? 'bg-purple-500/30 border-2 border-purple-400/60 text-purple-300'
                                    : studentAnswers[shuffledQuestions[idx]._id]
                                       ? 'bg-green-500/20 border border-green-400/40 text-green-300'
                                       : 'bg-white/10 border border-white/20 text-white/70 hover:bg-white/15'
                                    } ${(submitLoading || timerExpired) ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}
                              >
                                 {studentAnswers[shuffledQuestions[idx]._id] && idx !== currentQuestionIndex && (
                                    <Check className="w-3 h-3" />
                                 )}
                                 {(!studentAnswers[shuffledQuestions[idx]._id] || idx === currentQuestionIndex) && (
                                    <span>{idx + 1}</span>
                                 )}
                              </button>
                           ))}
                        </div>
                     </div>
                  </div>
               </div>

               {/* Warnings */}
               {fullScreenExited && (
                  <div className="backdrop-blur-2xl bg-red-500/10 border border-red-400/30 rounded-3xl">
                     <div className="p-4">
                        <div className="flex items-center space-x-3">
                           <AlertTriangle className="w-5 h-5 text-red-400" />
                           <div>
                              <p className="text-red-300 font-semibold">Security Warning ({warningCount}/3)</p>
                           </div>
                        </div>
                     </div>
                  </div>
               )}

               {/* Question Card */}
               <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-3xl overflow-hidden">
                  <div className="p-6 border-b border-white/10">
                     <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                           <div className="backdrop-blur-xl bg-gradient-to-r from-blue-500/20 to-cyan-500/20 border border-blue-400/30 rounded-2xl p-3">
                              <HelpCircle className="w-6 h-6 text-blue-300" />
                           </div>
                           <h2 className="text-2xl font-bold text-white">
                              Question {currentQuestionIndex + 1}
                           </h2>
                        </div>
                        <div className="text-right">
                           <p className="text-white/60 text-sm">Question Type</p>
                           <p className="text-white font-medium">
                              {currentQuestion.questionType === 'MCQ' ? 'Multiple Choice' :
                                 currentQuestion.questionType === 'TRUE_FALSE' ? 'True/False' :
                                    currentQuestion.questionType === 'SHORT_ANSWER' ? 'Short Answer' : 'Multiple Choice'}
                           </p>
                        </div>
                     </div>
                  </div>
                  <div className="p-8">
                     <p className="text-white text-xl leading-relaxed mb-8">{currentQuestion.text}</p>

                     {/* MCQ Options */}
                     {((currentQuestion.questionType === 'MCQ' || !currentQuestion.questionType) && currentQuestion.options && currentQuestion.options.length > 0) && (
                        <div className="space-y-4">
                           {currentQuestion.options.map((option, idx) => (
                              <div
                                 key={idx}
                                 className={`backdrop-blur-xl border rounded-2xl p-4 transition-all duration-300 cursor-pointer ${studentAnswers[currentQuestion._id] === option
                                    ? 'bg-purple-500/20 border-purple-400/40 shadow-lg shadow-purple-500/10'
                                    : 'bg-white/10 border-white/20 hover:bg-white/15 hover:border-white/30'
                                    }`}
                                 onClick={() => !submitLoading && !timerExpired && handleOptionChange(currentQuestion._id, option)}
                              >
                                 <label className="flex items-center space-x-4 cursor-pointer w-full">
                                    <input
                                       type="radio"
                                       name={`question-${currentQuestion._id}`}
                                       value={option}
                                       checked={studentAnswers[currentQuestion._id] === option}
                                       onChange={() => handleOptionChange(currentQuestion._id, option)}
                                       disabled={submitLoading || timerExpired}
                                       className="sr-only"
                                    />
                                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${studentAnswers[currentQuestion._id] === option
                                       ? 'border-purple-400 bg-purple-500/30'
                                       : 'border-white/40'
                                       }`}>
                                       {studentAnswers[currentQuestion._id] === option && (
                                          <div className="w-2.5 h-2.5 bg-purple-400 rounded-full"></div>
                                       )}
                                    </div>
                                    <div className="flex items-center space-x-3 flex-1">
                                       <span className={`font-semibold text-sm px-2 py-1 rounded-lg ${studentAnswers[currentQuestion._id] === option
                                          ? 'bg-purple-500/30 text-purple-300'
                                          : 'bg-white/10 text-white/70'
                                          }`}>
                                          {String.fromCharCode(65 + idx)}
                                       </span>
                                       <span className="text-white text-lg">{option}</span>
                                    </div>
                                 </label>
                              </div>
                           ))}
                        </div>
                     )}

                     {/* True/False Questions */}
                     {currentQuestion.questionType === 'TRUE_FALSE' && (
                        <div className="space-y-4">
                           {['True', 'False'].map((option, idx) => (
                              <div
                                 key={idx}
                                 className={`backdrop-blur-xl border rounded-2xl p-4 transition-all duration-300 cursor-pointer ${studentAnswers[currentQuestion._id] === option
                                    ? 'bg-purple-500/20 border-purple-400/40 shadow-lg shadow-purple-500/10'
                                    : 'bg-white/10 border-white/20 hover:bg-white/15 hover:border-white/30'
                                    }`}
                                 onClick={() => !submitLoading && !timerExpired && handleOptionChange(currentQuestion._id, option)}
                              >
                                 <label className="flex items-center space-x-4 cursor-pointer w-full">
                                    <input
                                       type="radio"
                                       name={`question-${currentQuestion._id}`}
                                       value={option}
                                       checked={studentAnswers[currentQuestion._id] === option}
                                       onChange={() => handleOptionChange(currentQuestion._id, option)}
                                       disabled={submitLoading || timerExpired}
                                       className="sr-only"
                                    />
                                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${studentAnswers[currentQuestion._id] === option
                                       ? 'border-purple-400 bg-purple-500/30'
                                       : 'border-white/40'
                                       }`}>
                                       {studentAnswers[currentQuestion._id] === option && (
                                          <div className="w-2.5 h-2.5 bg-purple-400 rounded-full"></div>
                                       )}
                                    </div>
                                    <span className={`text-lg font-medium ${studentAnswers[currentQuestion._id] === option
                                       ? 'text-purple-300'
                                       : 'text-white'
                                       }`}>
                                       {option}
                                    </span>
                                 </label>
                              </div>
                           ))}
                        </div>
                     )}

                     {/* Short Answer Questions */}
                     {currentQuestion.questionType === 'SHORT_ANSWER' && (
                        <div className="space-y-4">
                           <textarea
                              value={studentAnswers[currentQuestion._id] || ''}
                              onChange={(e) => handleOptionChange(currentQuestion._id, e.target.value)}
                              disabled={submitLoading || timerExpired}
                              placeholder="Type your answer here..."
                              className="w-full min-h-32 backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-4 text-white placeholder-white/50 focus:bg-white/15 focus:border-purple-400/40 focus:outline-none focus:ring-2 focus:ring-purple-500/20 resize-vertical"
                           />
                           <p className="text-white/60 text-sm">
                              {studentAnswers[currentQuestion._id]?.length || 0} characters
                           </p>
                        </div>
                     )}

                     {/* Error Display */}
                     {submitError && (
                        <div className="mt-6 backdrop-blur-xl bg-red-500/10 border border-red-400/30 rounded-2xl p-4">
                           <div className="flex items-center space-x-3">
                              <AlertTriangle className="w-5 h-5 text-red-400" />
                              <p className="text-red-300 font-medium">Error submitting exam</p>
                           </div>
                           <p className="text-red-200 mt-2">{submitError}</p>
                        </div>
                     )}
                  </div>
               </div>

               {/* Navigation and Submit */}
               <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-3xl">
                  <div className="p-6">
                     <div className="flex flex-col md:flex-row items-center justify-between space-y-4 md:space-y-0">
                        {/* Navigation Buttons */}
                        <div className=" items-center space-x-4 grid-cols-2 grid gap-2 w-full sm:w-auto">
                           <button
                              onClick={goToPreviousQuestion}
                              disabled={currentQuestionIndex === 0 || submitLoading || timerExpired}
                              className="cursor-pointer backdrop-blur-xl bg-white/10 hover:bg-white/15 disabled:bg-white/5 border border-white/20 disabled:border-white/10 text-white disabled:text-white/30 px-6 py-3 rounded-2xl font-medium transition-all duration-300 flex items-center space-x-2 disabled:cursor-not-allowed w-full"
                           >
                              <ChevronLeft className="w-4 h-4" />
                              <span>Previous</span>
                           </button>

                           <button
                              onClick={goToNextQuestion}
                              disabled={currentQuestionIndex === shuffledQuestions.length - 1 || submitLoading || timerExpired}
                              className="cursor-pointer backdrop-blur-xl bg-white/10 hover:bg-white/15 disabled:bg-white/5 border border-white/20 disabled:border-white/10 text-white disabled:text-white/30 px-6 py-3 rounded-2xl font-medium transition-all duration-300 flex items-center space-x-2 disabled:cursor-not-allowed w-full justify-center"
                           >
                              <span>Next</span>
                              <ChevronRight className="w-4 h-4" />
                           </button>
                        </div>

                        {/* Submit Button */}
                        <button
                           onClick={handleSubmitClick}
                           disabled={submitLoading || timerExpired}
                           className="cursor-pointer backdrop-blur-xl bg-gradient-to-r from-green-500/20 to-emerald-500/20 hover:from-green-500/30 hover:to-emerald-500/30 disabled:from-green-500/10 disabled:to-emerald-500/10 border border-green-400/30 disabled:border-green-400/20 text-green-300 disabled:text-green-400/50 px-8 py-3 rounded-2xl font-semibold transition-all duration-300 flex items-center space-x-2 disabled:cursor-not-allowed sm:w-auto w-full justify-center"
                        >
                           {submitLoading ? (
                              <>
                                 <div className="animate-spin w-4 h-4 border-2 border-green-400 border-t-transparent rounded-full"></div>
                                 <span>Submitting...</span>
                              </>
                           ) : (
                              <>
                                 <Check className="w-4 h-4" />
                                 <span>Submit Exam</span>
                              </>
                           )}
                        </button>
                     </div>
                  </div>
               </div>

               {/* Timer Expired Warning */}
               {timerExpired && (
                  <div className="backdrop-blur-2xl bg-red-500/10 border border-red-400/30 rounded-3xl">
                     <div className="p-6">
                        <div className="flex items-center space-x-3">
                           <AlertTriangle className="w-6 h-6 text-red-400" />
                           <div>
                              <p className="text-red-300 font-semibold text-lg">Time Expired</p>
                              <p className="text-red-200">Your exam time has expired. The exam will be submitted automatically.</p>
                           </div>
                        </div>
                     </div>
                  </div>
               )}
            </div>
         </div>

         {/* Submit Exam Modal */}
         <SubmitExamModal
            isOpen={showSubmitModal}
            onClose={() => setShowSubmitModal(false)}
            onConfirm={handleConfirmSubmit}
            answeredCount={getAnsweredCount()}
            totalQuestions={shuffledQuestions.length}
            unansweredQuestions={shuffledQuestions.length - getAnsweredCount()}
         />
      </>
   );
};

export default ExamInterface;
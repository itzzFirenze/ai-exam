import React, { useMemo } from 'react';
import {
   X,
   User,
   Award,
   CheckCircle,
   XCircle,
   AlertCircle,
   Timer,
   FileText
} from 'lucide-react';

const StudentAttemptModal = ({ attempt, exam, onClose }) => {
   const transformedData = useMemo(() => {
      if (!attempt || !exam) return { attempt: null, exam: null };

      const transformedExam = {
         ...exam,
         questions: exam.questionSet?.questions || exam.questions || [],
         totalMarks: exam.totalMarks,
         timeLimit: exam.durationMinutes || exam.timeLimit
      };

      const transformedAttempt = {
         ...attempt,
         answers: attempt.answers?.map(answer => ({
            questionId: answer.question?._id || answer.questionId,
            selectedOption: answer.studentSelectedOption ?? answer.selectedOption ?? null,
            isCorrect: answer.isCorrect
         })) || []
      };

      return { attempt: transformedAttempt, exam: transformedExam };
   }, [attempt, exam]);

   const { attempt: transformedAttempt, exam: transformedExam } = transformedData;

   if (!transformedAttempt || !transformedExam) return null;

   const { student, answers, totalScore, createdAt, timeSpent, startTime, endTime } = transformedAttempt;
   const { questions, totalMarks } = transformedExam;

   const totalQuestions = questions?.length || 0;
   const answeredQuestions = answers?.filter(a => a.selectedOption !== null && a.selectedOption !== undefined).length || 0;
   const correctAnswers = answers?.filter(a => a.isCorrect).length || 0;
   const wrongAnswers = answers?.filter(a => (a.selectedOption !== null && a.selectedOption !== undefined) && !a.isCorrect).length || 0;
   const unanswered = totalQuestions - answeredQuestions;

   const calculateTimeSpent = () => {
      if (timeSpent) return timeSpent;
      if (startTime && endTime) {
         return Math.floor((new Date(endTime) - new Date(startTime)) / 1000);
      }
      return 0;
   };

   const getQuestionAnswer = (questionId) => {
      return answers?.find(a => a.questionId === questionId);
   };

   const getStatusColor = (status) => {
      switch (status) {
         case 'correct': return 'text-green-300 bg-green-500/20 border-green-400/30';
         case 'wrong': return 'text-red-300 bg-red-500/20 border-red-400/30';
         case 'unanswered': return 'text-orange-300 bg-orange-500/20 border-orange-400/30';
         default: return 'text-white bg-white/10 border-white/20';
      }
   };

   const getStatusIcon = (status) => {
      switch (status) {
         case 'correct': return <CheckCircle className="w-4 h-4" />;
         case 'wrong': return <XCircle className="w-4 h-4" />;
         case 'unanswered': return <AlertCircle className="w-4 h-4" />;
         default: return <FileText className="w-4 h-4" />;
      }
   };

   const formatTime = (seconds) => {
      if (!seconds) return 'N/A';
      const hours = Math.floor(seconds / 3600);
      const minutes = Math.floor((seconds % 3600) / 60);
      const secs = seconds % 60;

      if (hours > 0) {
         return `${hours}h ${minutes}m ${secs}s`;
      } else if (minutes > 0) {
         return `${minutes}m ${secs}s`;
      } else {
         return `${secs}s`;
      }
   };

   const getCorrectAnswerIndex = (question) => {
      if (!question.options || !question.correctAnswer) return -1;
      return question.options.findIndex(option => option === question.correctAnswer);
   };

   return (
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
         <div className="bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 border border-white/20 rounded-3xl w-full max-w-5xl max-h-[95vh] overflow-hidden flex flex-col shadow-2xl">
            {/* Header */}
            <div className="px-6 py-4 border-b border-white/20 backdrop-blur-xl bg-white/5 flex-shrink-0">
               <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                     <div className="backdrop-blur-xl bg-gradient-to-r from-blue-500/20 to-purple-500/20 border border-blue-400/30 rounded-2xl p-3">
                        <User className="w-6 h-6 text-blue-300" />
                     </div>
                     <div>
                        <h2 className="text-2xl font-bold text-white">
                           {student?.firstName} {student?.lastName}'s Performance
                        </h2>
                        <p className="text-white/70">{transformedExam?.title}</p>
                     </div>
                  </div>
                  <button
                     onClick={onClose}
                     className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-3 hover:bg-white/15 transition-all duration-300 text-white hover:text-white-300 cursor-pointer"
                  >
                     <X className="w-6 h-6" />
                  </button>
               </div>
            </div>

            {/* Statistics Dashboard */}
            <div className="p-2 border-b border-white/20 backdrop-blur-xl bg-white/5 flex-shrink-0">
               <div className="grid grid-cols-6 gap-2">
                  <div className="backdrop-blur-xl bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border border-yellow-400/30 rounded-lg p-2 text-center">
                     <Award className="w-3 h-3 text-yellow-300 mx-auto mb-1" />
                     <p className="text-white/80 text-xs">Score</p>
                     <p className="text-white font-bold text-xs">{totalScore}/{totalMarks}</p>
                  </div>
                  <div className="backdrop-blur-xl bg-gradient-to-r from-green-500/20 to-emerald-500/20 border border-green-400/30 rounded-lg p-2 text-center">
                     <CheckCircle className="w-3 h-3 text-green-300 mx-auto mb-1" />
                     <p className="text-white/80 text-xs">Correct</p>
                     <p className="text-white font-bold text-xs">{correctAnswers}</p>
                  </div>
                  <div className="backdrop-blur-xl bg-gradient-to-r from-red-500/20 to-pink-500/20 border border-red-400/30 rounded-lg p-2 text-center">
                     <XCircle className="w-3 h-3 text-red-300 mx-auto mb-1" />
                     <p className="text-white/80 text-xs">Incorrect</p>
                     <p className="text-white font-bold text-xs">{wrongAnswers}</p>
                  </div>
                  <div className="backdrop-blur-xl bg-gradient-to-r from-orange-500/20 to-amber-500/20 border border-orange-400/30 rounded-lg p-2 text-center">
                     <AlertCircle className="w-3 h-3 text-orange-300 mx-auto mb-1" />
                     <p className="text-white/80 text-xs">Unanswered</p>
                     <p className="text-white font-bold text-xs">{unanswered}</p>
                  </div>
                  <div className="backdrop-blur-xl bg-gradient-to-r from-purple-500/20 to-indigo-500/20 border border-purple-400/30 rounded-lg p-2 text-center">
                     <Timer className="w-3 h-3 text-purple-300 mx-auto mb-1" />
                     <p className="text-white/80 text-xs">Time</p>
                     <p className="text-white font-bold text-xs">{formatTime(calculateTimeSpent())}</p>
                  </div>
                  <div className="backdrop-blur-xl bg-gradient-to-r from-blue-500/20 to-cyan-500/20 border border-blue-400/30 rounded-lg p-2 text-center">
                     <FileText className="w-3 h-3 text-blue-300 mx-auto mb-1" />
                     <p className="text-white/80 text-xs">Questions</p>
                     <p className="text-white font-bold text-xs">{totalQuestions}</p>
                  </div>
               </div>
            </div>

            {/* Questions Container */}
            <div
               id="questions-container"
               className="flex-1 overflow-y-auto p-6 space-y-6"
               style={{ maxHeight: 'calc(95vh - 250px)' }}
            >
               {questions?.map((question, questionIndex) => {
                  const answer = getQuestionAnswer(question._id);
                  const questionStatus = !answer || answer.selectedOption == null ? 'unanswered' :
                     (answer.isCorrect ? 'correct' : 'wrong');
                  const correctAnswerIndex = getCorrectAnswerIndex(question);

                  return (
                     <div key={question._id} className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl overflow-hidden">
                        {/* Question Header */}
                        <div className="p-6 border-b border-white/10">
                           <div className="flex items-start justify-between mb-4">
                              <div className="flex items-center space-x-4">
                                 <div className={`p-3 rounded-xl border ${getStatusColor(questionStatus)}`}>
                                    {getStatusIcon(questionStatus)}
                                 </div>
                                 <div>
                                    <h3 className="text-xl font-bold text-white">
                                       Question {questionIndex + 1}
                                    </h3>
                                    <div className="flex items-center space-x-4 mt-1">
                                       {/* <span className="text-white/70 text-sm">
                                          1 point
                                       </span> */}
                                       <span className={`text-sm px-3 py-1 rounded-full ${questionStatus === 'correct' ? 'bg-green-500/20 text-green-300 border border-green-400/30' :
                                          questionStatus === 'wrong' ? 'bg-red-500/20 text-red-300 border border-red-400/30' :
                                             'bg-orange-500/20 text-orange-300 border border-orange-400/30'
                                          }`}>
                                          {questionStatus === 'correct' && 'Correct'}
                                          {questionStatus === 'wrong' && 'Incorrect'}
                                          {questionStatus === 'unanswered' && 'Not Answered'}
                                       </span>
                                    </div>
                                 </div>
                              </div>
                              <div className="text-right">
                                 <div className="text-white/70 text-sm">Points Earned</div>
                                 <div className="text-2xl font-bold text-white">
                                    {questionStatus === 'correct' ? 1 : 0}/1
                                 </div>
                              </div>
                           </div>

                           {/* Question Text */}
                           <div className="text-white text-lg leading-relaxed bg-white/5 rounded-xl p-4 border border-white/10">
                              {question.text || question.questionText}
                           </div>
                        </div>

                        {/* Answer Options */}
                        <div className="p-6">
                           <div className="space-y-3">
                              {question.options?.map((option, optionIndex) => {
                                 const isSelected = answer?.selectedOption === option;
                                 const isCorrect = correctAnswerIndex === optionIndex;
                                 const isTheStudentsWrongChoice = isSelected && !isCorrect;
                                 const isTheCorrectChoice = isCorrect;

                                 let optionClass = 'border rounded-xl p-4 transition-all duration-300 flex items-center bg-white/5 border-white/15 ';
                                 let labelClass = 'w-8 h-8 rounded-full border-2 flex items-center justify-center text-sm font-bold flex-shrink-0 border-white/40 text-white/70 ';
                                 let textClass = 'text-white/90';

                                 if (isTheCorrectChoice) {
                                    optionClass = 'border rounded-xl p-4 transition-all duration-300 flex items-center bg-green-500/20 border-green-400/50 ';
                                    labelClass = 'w-8 h-8 rounded-full border-2 flex items-center justify-center text-sm font-bold flex-shrink-0 border-green-400 bg-green-500/30 text-green-200 ';
                                    textClass = 'text-green-200 font-medium';
                                 }

                                 if (isTheStudentsWrongChoice) {
                                    optionClass = 'border rounded-xl p-4 transition-all duration-300 flex items-center bg-red-500/20 border-red-400/50 ';
                                    labelClass = 'w-8 h-8 rounded-full border-2 flex items-center justify-center text-sm font-bold flex-shrink-0 border-red-400 bg-red-500/30 text-red-200 ';
                                    textClass = 'text-red-200 font-medium';
                                 }


                                 return (
                                    <div key={optionIndex} className={optionClass}>
                                       <div className="flex items-center space-x-4">
                                          <div className={labelClass}>
                                             {String.fromCharCode(65 + optionIndex)}
                                          </div>
                                          <span className={`text-base flex-1 ${textClass}`}>
                                             {option}
                                          </span>
                                          <div className="flex items-center space-x-2">
                                             {isSelected && (
                                                <span className={`text-xs px-2 py-1 rounded-full whitespace-nowrap ${isCorrect
                                                   ? 'bg-green-500/30 text-green-200 border border-green-400/40'
                                                   : 'bg-red-500/30 text-red-200 border border-red-400/40'
                                                   }`}>
                                                   Selected Answer
                                                </span>
                                             )}
                                             {isCorrect && (
                                                <span className="text-xs px-2 py-1 rounded-full bg-green-500/20 text-green-300 border border-green-400/30">
                                                   Correct Answer
                                                </span>
                                             )}
                                             {isSelected && isCorrect && <CheckCircle className="w-5 h-5 text-green-400" />}
                                             {isSelected && !isCorrect && <XCircle className="w-5 h-5 text-red-400" />}
                                             {!isSelected && isCorrect && <CheckCircle className="w-5 h-5 text-green-400" />}
                                          </div>
                                       </div>
                                    </div>
                                 );
                              })}
                           </div>
                        </div>
                     </div>
                  );
               })}

               {totalQuestions === 0 && (
                  <div className="text-center py-12">
                     <FileText className="w-16 h-16 text-white/30 mx-auto mb-4" />
                     <p className="text-white/70 text-lg">No questions available</p>
                  </div>
               )}
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-white/20 backdrop-blur-xl bg-white/5 flex-shrink-0">
               <div className="flex items-center justify-between">
                  <div className="text-white/70">
                     Submitted on {new Date(createdAt).toLocaleDateString()} at {new Date(createdAt).toLocaleTimeString()}
                  </div>
                  <button
                     onClick={onClose}
                     className="backdrop-blur-xl bg-gradient-to-r from-purple-500/20 to-blue-500/20 hover:from-purple-500/30 hover:to-blue-500/30 border border-purple-400/30 text-white px-6 py-3 rounded-xl font-medium transition-all duration-300 shadow-lg hover:shadow-xl cursor-pointer"
                  >
                     Close Review
                  </button>
               </div>
            </div>
         </div>
      </div>
   );
};

export default StudentAttemptModal;
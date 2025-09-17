import React, { useEffect } from 'react';
import { AlertTriangle, CheckCircle, X, Send } from 'lucide-react';

const SubmitExamModal = ({
   isOpen,
   onClose,
   onConfirm,
   answeredCount,
   totalQuestions,
   unansweredQuestions
}) => {
   useEffect(() => {
      if (isOpen) {
         const scrollY = window.scrollY;

         document.body.style.overflow = 'hidden';
         document.body.style.position = 'fixed';
         document.body.style.top = `-${scrollY}px`;
         document.body.style.width = '100%';

         return () => {
            document.body.style.overflow = '';
            document.body.style.position = '';
            document.body.style.top = '';
            document.body.style.width = '';

            window.scrollTo(0, scrollY);
         };
      }
   }, [isOpen]);

   if (!isOpen) return null;

   return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
         <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
         ></div>

         {/* Modal */}
         <div className="relative backdrop-blur-2xl bg-white/10 border border-white/20 rounded-3xl p-8 max-w-md w-full mx-4 shadow-2xl">
            {/* Close Button */}
            {/* <button
               onClick={onClose}
               className="cursor-pointer absolute top-4 right-4 backdrop-blur-xl bg-white/10 hover:bg-white/20 border border-white/20 rounded-2xl w-12 h-12 p-2 transition-all duration-300 flex items-center justify-center"
            >
               <X className="w-6 h-6 text-white" />
            </button> */}

            {/* Header */}
            <div className="text-center mb-6">
               <div className="backdrop-blur-xl bg-gradient-to-r from-orange-500/20 to-red-500/20 border border-orange-400/30 rounded-2xl p-3 w-fit mx-auto mb-4">
                  <AlertTriangle className="w-8 h-8 text-orange-300" />
               </div>
               <h2 className="text-2xl font-bold text-white mb-2">Submit Exam?</h2>
               <p className="text-white/70">
                  Are you sure you want to submit your exam? This action cannot be undone.
               </p>
            </div>

            {/* Summary */}
            <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-4 mb-6">
               <h3 className="text-white font-semibold mb-3">Exam Summary</h3>
               <div className="space-y-2">
                  <div className="flex justify-between items-center">
                     <span className="text-white/70">Total Questions:</span>
                     <span className="text-white font-medium">{totalQuestions}</span>
                  </div>
                  <div className="flex justify-between items-center">
                     <span className="text-white/70">Answered:</span>
                     <div className="flex items-center space-x-1">
                        <CheckCircle className="w-4 h-4 text-green-400" />
                        <span className="text-green-300 font-medium">{answeredCount}</span>
                     </div>
                  </div>
                  {unansweredQuestions > 0 && (
                     <div className="flex justify-between items-center">
                        <span className="text-white/70">Unanswered:</span>
                        <div className="flex items-center space-x-1">
                           <AlertTriangle className="w-4 h-4 text-yellow-400" />
                           <span className="text-yellow-300 font-medium">{unansweredQuestions}</span>
                        </div>
                     </div>
                  )}
                  <div className="flex justify-between items-center pt-2 border-t border-white/10">
                     <span className="text-white/70">Completion:</span>
                     <span className="text-purple-300 font-medium">
                        {Math.round((answeredCount / totalQuestions) * 100)}%
                     </span>
                  </div>
               </div>
            </div>

            {/* Warning for unanswered questions */}
            {unansweredQuestions > 0 && (
               <div className="backdrop-blur-xl bg-yellow-500/10 border border-yellow-400/30 rounded-2xl p-4 mb-6">
                  <div className="flex items-start space-x-3">
                     <AlertTriangle className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />
                     <div>
                        <p className="text-yellow-300 font-medium text-sm mb-1">
                           You have {unansweredQuestions} unanswered question{unansweredQuestions > 1 ? 's' : ''}
                        </p>
                        <p className="text-yellow-200/80 text-xs">
                           Unanswered questions will be marked as incorrect. You can go back and answer them before submitting.
                        </p>
                     </div>
                  </div>
               </div>
            )}

            {/* Action Buttons */}
            <div className="flex space-x-3">
               <button
                  onClick={onClose}
                  className="flex-1 cursor-pointer backdrop-blur-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white px-4 py-3 rounded-2xl font-medium transition-all duration-300"
               >
                  Go Back
               </button>
               <button
                  onClick={onConfirm}
                  className="flex-1 cursor-pointer backdrop-blur-xl bg-gradient-to-r from-green-500/20 to-emerald-500/20 hover:from-green-500/30 hover:to-emerald-500/30 border border-green-400/30 text-green-300 px-4 py-3 rounded-2xl font-medium transition-all duration-300 flex items-center justify-center space-x-2"
               >
                  <Send className="w-4 h-4" />
                  <span>Submit Exam</span>
               </button>
            </div>

            {/* Final confirmation text */}
            <p className="text-center text-white/50 text-xs mt-4">
               Once submitted, you cannot make any changes to your answers
            </p>
         </div>
      </div>
   );
};

export default SubmitExamModal;
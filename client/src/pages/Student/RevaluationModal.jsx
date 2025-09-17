import React, { useState, useEffect } from 'react';
import { X, RotateCcw, FileText } from 'lucide-react';

const RevaluationModal = ({
   isOpen,
   onClose,
   onSubmit,
   loading = false,
   questionNumber,
   questionText,
   correctAnswer,
   studentAnswer
}) => {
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

   const [description, setDescription] = useState('');
   const [errors, setErrors] = useState({});

   const validateForm = () => {
      const newErrors = {};

      if (!description.trim()) {
         newErrors.description = 'Please provide a description for your revaluation request.';
      } else if (description.trim().length < 10) {
         newErrors.description = 'Description must be at least 10 characters long.';
      } else if (description.trim().length > 500) {
         newErrors.description = 'Description must not exceed 500 characters.';
      }

      setErrors(newErrors);
      return Object.keys(newErrors).length === 0;
   };

   const handleSubmit = (e) => {
      e.preventDefault();

      if (validateForm()) {
         onSubmit(description.trim());
         handleClose();
      }
   };

   const handleClose = () => {
      setDescription('');
      setErrors({});
      onClose();
   };

   const handleDescriptionChange = (e) => {
      setDescription(e.target.value);
      // Clear error when user starts typing
      if (errors.description) {
         setErrors(prev => ({ ...prev, description: '' }));
      }
   };

   if (!isOpen) return null;

   return (
      <div
         className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-2 sm:p-4"
         onClick={(e) => {
            if (e.target === e.currentTarget) {
               handleClose();
            }
         }}
      >
         <div
            className="backdrop-blur-2xl bg-white/10 border border-white/20 rounded-2xl sm:rounded-3xl max-w-2xl w-full max-h-[98vh] sm:max-h-[95vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
         >
            {/* Fixed Header */}
            <div className="flex-shrink-0 p-4 sm:p-8 pb-3 sm:pb-3 pt-4 sm:pt-4">
               <div className="flex items-start sm:items-center justify-between gap-3">
                  <div className="flex items-start sm:items-center gap-2 sm:gap-3 flex-1 min-w-0">
                     <div className="backdrop-blur-xl bg-yellow-500/20 border border-yellow-400/30 rounded-xl sm:rounded-2xl p-1.5 sm:p-2 flex-shrink-0">
                        <RotateCcw className="w-4 h-4 sm:w-6 sm:h-6 text-yellow-300" />
                     </div>
                     <div className="min-w-0">
                        <h2 className="text-lg sm:text-2xl lg:text-3xl font-bold text-white leading-tight">
                           Apply for <span className="block sm:inline">Revaluation</span>
                        </h2>
                        <p className="text-white/70 text-sm sm:text-base">Question {questionNumber}</p>
                     </div>
                  </div>
                  <button
                     onClick={handleClose}
                     disabled={loading}
                     className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl sm:rounded-2xl p-2 sm:p-3 hover:bg-white/15 transition-all duration-300 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0"
                  >
                     <X className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                  </button>
               </div>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 px-4 sm:px-8 pb-4 sm:pb-8 overflow-y-auto">
               {/* Question Details */}
               <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-xl sm:rounded-2xl p-4 sm:p-6 mb-4">
                  <h3 className="text-lg sm:text-xl font-bold text-white mb-3 sm:mb-1 flex items-center">
                     <FileText className="w-4 h-4 sm:w-5 sm:h-5 mr-2 sm:mr-3 text-purple-400" />
                     Question <span className="block sm:inline">Details</span>
                  </h3>

                  <div className="space-y-4 sm:space-y-4">
                     <div>
                        <p className="text-white/70 text-sm mb-2">Question:</p>
                        <p className="text-white leading-relaxed text-sm sm:text-base">{questionText}</p>
                     </div>

                     <div className="grid grid-cols-1 gap-3 sm:gap-4">
                        <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-xl p-3 sm:p-4">
                           <p className="text-white/70 text-sm mb-2">Your Answer</p>
                           <p className="text-red-300 font-semibold text-sm sm:text-base break-words">
                              {studentAnswer || '[No Answer]'}
                           </p>
                        </div>
                        <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-xl p-3 sm:p-4">
                           <p className="text-white/70 text-sm mb-2">Correct Answer</p>
                           <p className="text-green-300 font-semibold text-sm sm:text-base break-words">{correctAnswer}</p>
                        </div>
                     </div>
                  </div>
               </div>

               {/* Form */}
               <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-2">
                  <div>
                     <label
                        htmlFor="description"
                        className="block text-white font-semibold text-base sm:text-lg mb-2 sm:mb-3"
                     >
                        Reason for <span className="block sm:inline">Revaluation Request*<div className='text-sm text-white/70 sm:inline'>(min 10 characters)</div></span>
                     </label>
                     <textarea
                        id="description"
                        value={description}
                        onChange={handleDescriptionChange}
                        disabled={loading}
                        placeholder="Please explain why you believe this question should be revalued. Be specific about your concerns or reasoning."
                        className={`w-full h-24 sm:h-20 backdrop-blur-xl bg-white/5 border rounded-xl sm:rounded-2xl px-3 sm:px-4 py-2 sm:py-3 text-white placeholder-white/50 resize-none transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-yellow-400/50 text-sm sm:text-base ${errors.description
                           ? 'border-red-400/50 focus:border-red-400/50'
                           : 'border-white/20 focus:border-yellow-400/50'
                           }`}
                        maxLength={500}
                     />
                     {errors.description && (
                        <p className="text-red-400 text-sm mt-2">{errors.description}</p>
                     )}

                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 pt-2">
                     <button
                        type="button"
                        onClick={handleClose}
                        disabled={loading}
                        className="order-2 sm:order-1 flex-1 backdrop-blur-xl bg-white/5 hover:bg-white/10 border border-white/20 text-white px-4 sm:px-6 py-3 rounded-xl sm:rounded-2xl font-medium transition-all duration-300 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base"
                     >
                        Cancel
                     </button>
                     <button
                        type="submit"
                        disabled={loading || !description.trim()}
                        className="order-1 sm:order-2 flex-1 backdrop-blur-xl bg-yellow-500/20 hover:bg-yellow-500/30 border border-yellow-400/30 text-yellow-300 px-4 sm:px-6 py-3 rounded-xl sm:rounded-2xl font-medium transition-all duration-300 flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base"
                     >
                        {loading ? (
                           <>
                              <div className="animate-spin w-4 h-4 border-2 border-yellow-400 border-t-transparent rounded-full"></div>
                              <span>Submitting...</span>
                           </>
                        ) : (
                           <>
                              <RotateCcw className="w-4 h-4" />
                              <span>Submit <span className="hidden xs:inline">Request</span></span>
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

export default RevaluationModal;
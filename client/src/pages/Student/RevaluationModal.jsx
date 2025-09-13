import React, { useState, useEffect } from 'react';
import { X, RotateCcw, FileText } from 'lucide-react';

const RevaluationModal = ({
   isOpen,
   onClose,
   onSubmit,
   loading = false,
   questionNumber,
   questionText,
   studentAnswer,
   correctAnswer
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
         className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4"
         onClick={(e) => {
            if (e.target === e.currentTarget) {
               handleClose();
            }
         }}
      >
         <div
            className="backdrop-blur-2xl bg-white/10 border border-white/20 rounded-3xl max-w-2xl w-full max-h-[95vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
         >
            {/* Fixed Header */}
            <div className="flex-shrink-0 p-8 pb-4 pt-6">
               <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                     <div className="backdrop-blur-xl bg-yellow-500/20 border border-yellow-400/30 rounded-2xl p-2">
                        <RotateCcw className="w-6 h-6 text-yellow-300" />
                     </div>
                     <div>
                        <h2 className="text-3xl font-bold text-white">Apply for Revaluation</h2>
                        <p className="text-white/70">Question {questionNumber}</p>
                     </div>
                  </div>
                  <button
                     onClick={handleClose}
                     disabled={loading}
                     className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-3 hover:bg-white/15 transition-all duration-300 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                     <X className="w-6 h-6 text-white" />
                  </button>
               </div>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 px-8 pb-8">
               {/* Question Details */}
               <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-6 mb-3">
                  <h3 className="text-xl font-bold text-white mb-1 flex items-center">
                     <FileText className="w-5 h-5 mr-3 text-purple-400" />
                     Question Details
                  </h3>

                  <div className="space-y-6">
                     <div>
                        <p className="text-white/70 text-sm mb-2">Question:</p>
                        <p className="text-white leading-relaxed">{questionText}</p>
                     </div>

                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-xl p-4">
                           <p className="text-white/70 text-sm mb-2">Your Answer</p>
                           <p className="text-red-300 font-semibold">
                              {studentAnswer || '[No Answer]'}
                           </p>
                        </div>
                        <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-xl p-4">
                           <p className="text-white/70 text-sm mb-2">Correct Answer</p>
                           <p className="text-green-300 font-semibold">{correctAnswer}</p>
                        </div>
                     </div>
                  </div>
               </div>

               {/* Form */}
               <form onSubmit={handleSubmit} className="space-y-2">
                  <div>
                     <label
                        htmlFor="description"
                        className="block text-white font-semibold text-lg mb-3"
                     >
                        Reason for Revaluation Request * (min 10 characters)
                     </label>
                     <textarea
                        id="description"
                        value={description}
                        onChange={handleDescriptionChange}
                        disabled={loading}
                        placeholder="Please explain why you believe this question should be revalued. Be specific about your concerns or reasoning."
                        className={`w-full h-20 backdrop-blur-xl bg-white/5 border rounded-2xl px-4 py-3 text-white placeholder-white/50 resize-none transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-yellow-400/50 ${errors.description
                           ? 'border-red-400/50 focus:border-red-400/50'
                           : 'border-white/20 focus:border-yellow-400/50'
                           }`}
                        maxLength={500}
                     />
                  </div>

                  {/* Action Buttons */}
                  <div className="flex space-x-4 pt-2">
                     <button
                        type="button"
                        onClick={handleClose}
                        disabled={loading}
                        className="flex-1 backdrop-blur-xl bg-white/5 hover:bg-white/10 border border-white/20 text-white px-6 py-3 rounded-2xl font-medium transition-all duration-300 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                     >
                        Cancel
                     </button>
                     <button
                        type="submit"
                        disabled={loading || !description.trim()}
                        className="flex-1 backdrop-blur-xl bg-yellow-500/20 hover:bg-yellow-500/30 border border-yellow-400/30 text-yellow-300 px-6 py-3 rounded-2xl font-medium transition-all duration-300 flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                     >
                        {loading ? (
                           <>
                              <div className="animate-spin w-4 h-4 border-2 border-yellow-400 border-t-transparent rounded-full"></div>
                              <span>Submitting...</span>
                           </>
                        ) : (
                           <>
                              <RotateCcw className="w-4 h-4" />
                              <span>Submit Request</span>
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
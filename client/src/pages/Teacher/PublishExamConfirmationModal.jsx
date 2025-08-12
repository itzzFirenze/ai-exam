import React, { useEffect } from 'react';
import { Send, Calendar, Users, Clock, BookOpen } from 'lucide-react';

const PublishExamConfirmationModal = ({
   showModal,
   title = "Publish Exam",
   message = "Are you sure you want to publish this exam?",
   examTitle = "",
   examDetails = {},
   warningText = "Once published, students will be able to see and take this exam.",
   confirmText = "Publish Exam",
   cancelText = "Cancel",
   loading = false,
   onConfirm,
   onCancel
}) => {
   useEffect(() => {
      if (showModal) {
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
   }, [showModal]);

   const handleBackdropClick = (e) => {
      if (e.target === e.currentTarget) {
         onCancel();
      }
   };

   const formatDate = (dateString) => {
      if (!dateString) return 'Not set';
      return new Date(dateString).toLocaleDateString('en-US', {
         year: 'numeric',
         month: 'long',
         day: 'numeric',
         hour: '2-digit',
         minute: '2-digit'
      });
   };

   if (!showModal) return null;

   return (
      <div
         className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
         onClick={handleBackdropClick}
         style={{ touchAction: 'none' }}
      >
         <div
            className="backdrop-blur-2xl bg-white/10 border border-white/20 rounded-3xl p-8 max-w-lg w-full mx-4"
            onClick={(e) => e.stopPropagation()}
         >
            <div className="flex items-center justify-center w-16 h-16 mx-auto mb-6 rounded-full bg-green-500/20 border border-green-400/30">
               <Send className="w-8 h-8 text-green-400" />
            </div>

            <h3 className="text-2xl font-bold text-white text-center mb-4">
               {title}
            </h3>

            <p className="text-white/80 text-center mb-4">
               {message}
            </p>

            {examTitle && (
               <div className="bg-white/10 rounded-lg p-4 mb-6 border border-white/10">
                  <h4 className="text-white font-semibold text-lg mb-3 text-center">
                     {examTitle}
                  </h4>

                  {examDetails && (
                     <div className="space-y-3">
                        {examDetails.subject && (
                           <div className="flex items-center text-white/80 text-sm">
                              <BookOpen className="w-4 h-4 mr-3 text-blue-400" />
                              <span className="font-medium">Subject:</span>
                              <span className="ml-2">{examDetails.subject}</span>
                           </div>
                        )}

                        {examDetails.scheduledDate && (
                           <div className="flex items-center text-white/80 text-sm">
                              <Calendar className="w-4 h-4 mr-3 text-purple-400" />
                              <span className="font-medium">Scheduled:</span>
                              <span className="ml-2">{formatDate(examDetails.scheduledDate)}</span>
                           </div>
                        )}

                        {examDetails.durationMinutes && (
                           <div className="flex items-center text-white/80 text-sm">
                              <Clock className="w-4 h-4 mr-3 text-yellow-400" />
                              <span className="font-medium">Duration:</span>
                              <span className="ml-2">{examDetails.durationMinutes} minutes</span>
                           </div>
                        )}

                        {examDetails.assignedStudents && (
                           <div className="flex items-center text-white/80 text-sm">
                              <Users className="w-4 h-4 mr-3 text-green-400" />
                              <span className="font-medium">Students:</span>
                              <span className="ml-2">
                                 {examDetails.assignedStudents.length > 0
                                    ? `${examDetails.assignedStudents.length} assigned`
                                    : 'All students'
                                 }
                              </span>
                           </div>
                        )}
                     </div>
                  )}
               </div>
            )}

            <p className="text-green-300 text-sm text-center mb-8 bg-green-500/10 rounded-lg p-3 border border-green-400/20">
               {warningText}
            </p>

            <div className="flex space-x-4">
               <button
                  onClick={onCancel}
                  disabled={loading}
                  className="flex-1 backdrop-blur-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white px-6 py-3 rounded-xl font-medium transition-all duration-300 disabled:opacity-50 cursor-pointer"
               >
                  {cancelText}
               </button>
               <button
                  onClick={onConfirm}
                  disabled={loading}
                  className="flex-1 backdrop-blur-xl bg-green-500/20 hover:bg-green-500/30 border border-green-400/30 text-green-300 px-6 py-3 rounded-xl font-medium transition-all duration-300 disabled:opacity-50 cursor-pointer flex items-center justify-center space-x-2"
               >
                  {loading ? (
                     <span>Publishing...</span>
                  ) : (
                     <>
                        <Send className="w-4 h-4" />
                        <span>{confirmText}</span>
                     </>
                  )}
               </button>
            </div>
         </div>
      </div>
   );
};

export default PublishExamConfirmationModal;
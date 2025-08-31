import React from 'react';
import { UserCheck } from 'lucide-react';

const VerifyTeacherModal = ({
   isOpen,
   onClose,
   onConfirm,
   teacherName,
   roleId,
   isLoading
}) => {
   if (!isOpen) return null;

   return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
         <div className="backdrop-blur-2xl bg-white/10 border border-white/20 rounded-3xl p-8 max-w-md w-full mx-4 animate-in fade-in zoom-in-95 duration-300">
            <div className="flex items-center justify-center w-16 h-16 mx-auto mb-6 rounded-full bg-green-500/20 border border-green-400/30">
               <UserCheck className="w-8 h-8 text-green-400" />
            </div>
            <h3 className="text-2xl font-bold text-white text-center mb-4">Verify Teacher</h3>
            <p className="text-white/80 text-center mb-2">
               Are you sure you want to verify this teacher?
            </p>
            <p className="text-white font-medium text-center mb-8 bg-white/10 rounded-lg p-3">
               {teacherName} - {roleId}
            </p>
            <p className="text-green-300 text-sm text-center mb-8">
               This will grant them full teacher privileges.
            </p>
            <div className="flex space-x-4">
               <button
                  onClick={onClose}
                  className="flex-1 backdrop-blur-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white px-6 py-3 rounded-xl font-medium transition-all duration-300 cursor-pointer"
               >
                  Cancel
               </button>
               <button
                  onClick={onConfirm}
                  disabled={isLoading}
                  className="flex-1 backdrop-blur-xl bg-green-500/20 hover:bg-green-500/30 border border-green-400/30 text-green-300 px-6 py-3 rounded-xl font-medium transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
               >
                  {isLoading ? 'Verifying...' : 'Verify'}
               </button>
            </div>
         </div>
      </div>
   );
};

export default VerifyTeacherModal;
import React from 'react';
import { AlertTriangle } from 'lucide-react';

const FullScreenWarningModal = ({ isOpen, warningCount, onConfirm }) => {
   if (!isOpen) return null;

   return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
         <div className="backdrop-blur-2xl bg-gradient-to-r from-red-500/10 to-orange-500/10 border border-red-400/30 rounded-3xl p-6 max-w-md mx-4">
            <div className="flex items-center space-x-3 mb-4">
               <AlertTriangle className="w-6 h-6 text-red-400" />
               <h3 className="text-red-300 font-bold text-lg">
                  Security Warning ({warningCount}/3)
               </h3>
            </div>
            <p className="text-red-200 mb-6">
               You exited fullscreen mode. Click OK to return to fullscreen and continue your exam.
            </p>
            <button
               onClick={onConfirm}
               className="w-full backdrop-blur-xl bg-red-500/20 hover:bg-red-500/30 border border-red-400/40 text-red-200 px-4 py-3 rounded-xl font-medium transition-all duration-300 cursor-pointer"
            >
               OK - Return to Fullscreen
            </button>
         </div>
      </div>
   );
};

export default FullScreenWarningModal;
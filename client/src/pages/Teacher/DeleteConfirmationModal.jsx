import React from 'react';
import { Trash2 } from 'lucide-react';

const DeleteConfirmationModal = ({
   showModal,
   title = "Delete Item",
   message = "Are you sure you want to delete this item?",
   itemName = "",
   warningText = "This action cannot be undone.",
   confirmText = "Delete",
   cancelText = "Cancel",
   loading = false,
   onConfirm,
   onCancel
}) => {
   if (!showModal) return null;

   return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
         <div className="backdrop-blur-2xl bg-white/10 border border-white/20 rounded-3xl p-8 max-w-md w-full mx-4">
            <div className="flex items-center justify-center w-16 h-16 mx-auto mb-6 rounded-full bg-red-500/20 border border-red-400/30">
               <Trash2 className="w-8 h-8 text-red-400" />
            </div>

            <h3 className="text-2xl font-bold text-white text-center mb-4">
               {title}
            </h3>

            <p className="text-white/80 text-center mb-2">
               {message}
            </p>

            {itemName && (
               <p className="text-white font-medium text-center mb-8 bg-white/10 rounded-lg p-3">
                  {itemName}
               </p>
            )}

            <p className="text-red-300 text-sm text-center mb-8">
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
                  className="flex-1 backdrop-blur-xl bg-red-500/20 hover:bg-red-500/30 border border-red-400/30 text-red-300 px-6 py-3 rounded-xl font-medium transition-all duration-300 disabled:opacity-50 cursor-pointer"
               >
                  {loading ? 'Deleting...' : confirmText}
               </button>
            </div>
         </div>
      </div>
   );
};

export default DeleteConfirmationModal;
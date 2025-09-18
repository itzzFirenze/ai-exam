import React from 'react';
import { CheckCircle, XCircle, AlertCircle, Info, X } from 'lucide-react';

const Toast = ({ type, title, message, onClose }) => {
   const getToastConfig = () => {
      switch (type) {
         case 'success':
            return {
               bgColor: 'bg-green-500/10',
               borderColor: 'border-green-400/30',
               titleColor: 'text-green-300',
               messageColor: 'text-green-200',
               icon: CheckCircle,
               iconColor: 'text-green-400'
            };
         case 'error':
            return {
               bgColor: 'bg-red-500/10',
               borderColor: 'border-red-400/30',
               titleColor: 'text-red-300',
               messageColor: 'text-red-200',
               icon: XCircle,
               iconColor: 'text-red-400'
            };
         case 'warning':
            return {
               bgColor: 'bg-yellow-500/10',
               borderColor: 'border-yellow-400/30',
               titleColor: 'text-yellow-300',
               messageColor: 'text-yellow-200',
               icon: AlertCircle,
               iconColor: 'text-yellow-400'
            };
         case 'info':
            return {
               bgColor: 'bg-blue-500/10',
               borderColor: 'border-blue-400/30',
               titleColor: 'text-blue-300',
               messageColor: 'text-blue-200',
               icon: Info,
               iconColor: 'text-blue-400'
            };
         default:
            return {
               bgColor: 'bg-gray-500/10',
               borderColor: 'border-gray-400/30',
               titleColor: 'text-gray-300',
               messageColor: 'text-gray-200',
               icon: Info,
               iconColor: 'text-gray-400'
            };
      }
   };

   const config = getToastConfig();
   const IconComponent = config.icon;

   return (
      <>
         {/* Desktop/Tablet Toast */}
         <div className="hidden sm:block fixed pt-[100px] top-6 right-6 z-[9999] max-w-sm w-full animate-in slide-in-from-right-4 duration-300">
            <div className={`backdrop-blur-2xl ${config.bgColor} border ${config.borderColor} rounded-3xl p-6 shadow-2xl`}>
               <div className="flex items-center space-x-4">
                  <div className={`flex-shrink-0 ${config.iconColor}`}>
                     <IconComponent className="w-6 h-6" />
                  </div>
                  <div className="flex-1 min-w-0">
                     <p className={`${config.titleColor} font-semibold text-lg mb-1`}>{title}</p>
                     <p className={`${config.messageColor} text-sm leading-relaxed`}>{message}</p>
                  </div>
                  {onClose && (
                     <button
                        onClick={onClose}
                        className="flex-shrink-0 ml-4 rounded-lg p-1 hover:bg-white/10 transition-all duration-200 cursor-pointer"
                     >
                        <X className="w-5 h-5 text-white/50 hover:text-white/70" />
                     </button>
                  )}
               </div>
            </div>
         </div>

         {/* Mobile Toast */}
         <div className="sm:hidden fixed top-4 left-4 right-4 z-[9999] animate-in slide-in-from-top-4 duration-300">
            <div className={`backdrop-blur-2xl ${config.bgColor} border ${config.borderColor} rounded-2xl p-4 shadow-2xl`}>
               <div className="flex items-start space-x-3">
                  <div className={`flex-shrink-0 ${config.iconColor} mt-0.5`}>
                     <IconComponent className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                     <p className={`${config.titleColor} font-semibold text-base mb-1 leading-tight`}>{title}</p>
                     <p className={`${config.messageColor} text-sm leading-relaxed`}>{message}</p>
                  </div>
                  {onClose && (
                     <button
                        onClick={onClose}
                        className="flex-shrink-0 rounded-lg p-1 hover:bg-white/10 transition-all duration-200 cursor-pointer ml-2"
                     >
                        <X className="w-4 h-4 text-white/50 hover:text-white/70" />
                     </button>
                  )}
               </div>
            </div>
         </div>
      </>
   );
};

export default Toast;
import React from 'react';
import { useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';

// Animation variants
export const pageVariants = {
   initial: {
      opacity: 0,
      scale: 0.98,
      y: 20,
   },
   enter: {
      opacity: 1,
      scale: 1,
      y: 0,
      transition: {
         duration: 0.4,
         ease: [0.25, 0.46, 0.45, 0.94],
      },
   },
   exit: {
      opacity: 0,
      scale: 0.95,
      y: -20,
      transition: {
         duration: 0.3,
         ease: [0.25, 0.46, 0.45, 0.94],
      },
   },
};

export const authPageVariants = {
   initial: {
      opacity: 0,
      x: 100,
      scale: 0.98,
   },
   enter: {
      opacity: 1,
      x: 0,
      scale: 1,
      transition: {
         duration: 0.5,
         ease: [0.25, 0.46, 0.45, 0.94],
      },
   },
   exit: {
      opacity: 0,
      x: -100,
      scale: 0.95,
      transition: {
         duration: 0.4,
         ease: [0.25, 0.46, 0.45, 0.94],
      },
   },
};

export const dashboardVariants = {
   initial: {
      opacity: 0,
      scale: 0.96,
   },
   enter: {
      opacity: 1,
      scale: 1,
      transition: {
         duration: 0.4,
         ease: 'easeOut',
      },
   },
   exit: {
      opacity: 0,
      scale: 1.02,
      transition: {
         duration: 0.3,
         ease: 'easeIn',
      },
   },
};

// Page wrapper component
export const PageWrapper = ({ children, variant = 'default' }) => {
   const variants = {
      default: pageVariants,
      auth: authPageVariants,
      dashboard: dashboardVariants,
   };

   return (
      <motion.div
         initial="initial"
         animate="enter"
         exit="exit"
         variants={variants[variant]}
         className="w-full min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900"
      >
         {children}
      </motion.div>
   );
};

// Loading overlay component
export const LoadingOverlay = () => (
   <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 z-50 flex items-center justify-center"
   >
      <motion.div
         animate={{
            rotate: 360,
            scale: [1, 1.1, 1],
         }}
         transition={{
            rotate: { duration: 2, repeat: Infinity, ease: "linear" },
            scale: { duration: 1, repeat: Infinity, ease: "easeInOut" }
         }}
         className="w-16 h-16 border-4 border-cyan-400 border-t-transparent rounded-full"
      />
   </motion.div>
);

// Animated header component
export const AnimatedHeader = ({ children }) => {
   const location = useLocation();
   const noHeaderPaths = ['/login', '/register'];
   const shouldShowHeader = !noHeaderPaths.includes(location.pathname);

   return (
      <AnimatePresence>
         {shouldShowHeader && (
            <motion.div
               initial={{ y: -100, opacity: 0 }}
               animate={{ y: 0, opacity: 1 }}
               exit={{ y: -100, opacity: 0 }}
               transition={{ duration: 0.3, ease: 'easeOut' }}
            >
               {children}
            </motion.div>
         )}
      </AnimatePresence>
   );
};
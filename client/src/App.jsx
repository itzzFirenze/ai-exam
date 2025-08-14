import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import "react-datepicker/dist/react-datepicker.css";
import './App.css';
import Header from './components/Common/Header';
import PrivateRoute from './components/PrivateRoute';
import HomePage from './pages/HomePage';
import LoginPage from './pages/Auth/LoginPage';
import RegisterPage from './pages/Auth/RegisterPage';
import AdminDashboard from './pages/Admin/AdminDashboard';
import TeacherDashboard from './pages/Teacher/TeacherDashboard';
import StudentDashboard from './pages/Student/StudentDashboard';
import AdminUserManagement from './pages/Admin/AdminUserManagement';
import AdminCourseManagement from './pages/Admin/AdminCourseManagement';
import AdminSubjectManagement from './pages/Admin/AdminSubjectManagement';
import TeacherQuestionGeneration from './pages/Teacher/TeacherQuestionGeneration';
import TeacherExamCreation from './pages/Teacher/TeacherExamCreation';
import TeacherRevaluationRequests from './pages/Teacher/TeacherRevaluationRequests';
import StudentMyExams from './pages/Student/StudentMyExams';
import StudentTakeExam from './pages/Student/StudentTakeExam';
import StudentMyResults from './pages/Student/StudentMyResults';
import StudentAttemptDetails from './pages/Student/StudentAttemptDetails';
import StudentMySubjects from './pages/Student/StudentMySubjects';
import TeacherResultView from './pages/Teacher/TeacherResultView';

// Page transition variants
const pageVariants = {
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
         ease: [0.25, 0.46, 0.45, 0.94], // Custom easing for smoothness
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

// Special variants for auth pages (slide effect)
const authPageVariants = {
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

// Dashboard transition variants (fade with slight scale)
const dashboardVariants = {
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

// Page wrapper component with transitions - FIXED for scrolling
const PageWrapper = ({ children, variant = 'default' }) => {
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
      // REMOVED the problematic style prop that was preventing scrolling
      >
         {children}
      </motion.div>
   );
};

// Enhanced Routes with transitions
const AnimatedRoutes = () => {
   const location = useLocation();

   return (
      <AnimatePresence mode="wait" initial={false}>
         <Routes location={location} key={location.pathname}>
            <Route
               path="/"
               element={
                  <PageWrapper>
                     <HomePage />
                  </PageWrapper>
               }
            />
            <Route
               path="/login"
               element={
                  <PageWrapper variant="auth">
                     <LoginPage />
                  </PageWrapper>
               }
            />
            <Route
               path="/register"
               element={
                  <PageWrapper variant="auth">
                     <RegisterPage />
                  </PageWrapper>
               }
            />

            <Route path="/admin/dashboard" element={<PrivateRoute roles={['admin']} />}>
               <Route
                  index
                  element={
                     <PageWrapper variant="dashboard">
                        <AdminDashboard />
                     </PageWrapper>
                  }
               />
               <Route
                  path="users"
                  element={
                     <PageWrapper variant="dashboard">
                        <AdminUserManagement />
                     </PageWrapper>
                  }
               />
               <Route
                  path="courses"
                  element={
                     <PageWrapper variant="dashboard">
                        <AdminCourseManagement />
                     </PageWrapper>
                  }
               />
               <Route
                  path="subjects"
                  element={
                     <PageWrapper variant="dashboard">
                        <AdminSubjectManagement />
                     </PageWrapper>
                  }
               />
            </Route>

            <Route path="/teacher/dashboard" element={<PrivateRoute roles={['teacher']} />}>
               <Route
                  index
                  element={
                     <PageWrapper variant="dashboard">
                        <TeacherDashboard />
                     </PageWrapper>
                  }
               />
               <Route
                  path="question-generation"
                  element={
                     <PageWrapper variant="dashboard">
                        <TeacherQuestionGeneration />
                     </PageWrapper>
                  }
               />
               <Route
                  path="exam-creation"
                  element={
                     <PageWrapper variant="dashboard">
                        <TeacherExamCreation />
                     </PageWrapper>
                  }
               />
               <Route
                  path="results"
                  element={
                     <PageWrapper variant="dashboard">
                        <TeacherResultView />
                     </PageWrapper>
                  }
               />
               <Route
                  path="revaluation-requests"
                  element={
                     <PageWrapper variant="dashboard">
                        <TeacherRevaluationRequests />
                     </PageWrapper>
                  }
               />
            </Route>

            <Route path="/student/dashboard" element={<PrivateRoute roles={['student']} />}>
               <Route
                  index
                  element={
                     <PageWrapper variant="dashboard">
                        <StudentDashboard />
                     </PageWrapper>
                  }
               />
               <Route
                  path="my-exams"
                  element={
                     <PageWrapper variant="dashboard">
                        <StudentMyExams />
                     </PageWrapper>
                  }
               />
               <Route
                  path="take-exam/:id"
                  element={
                     <PageWrapper variant="dashboard">
                        <StudentTakeExam />
                     </PageWrapper>
                  }
               />
               <Route
                  path="my-results"
                  element={
                     <PageWrapper variant="dashboard">
                        <StudentMyResults />
                     </PageWrapper>
                  }
               />
               <Route
                  path="exam-results/:attemptId"
                  element={
                     <PageWrapper variant="dashboard">
                        <StudentAttemptDetails />
                     </PageWrapper>
                  }
               />
               <Route
                  path="my-subjects"
                  element={
                     <PageWrapper variant="dashboard">
                        <StudentMySubjects />
                     </PageWrapper>
                  }
               />
            </Route>
         </Routes>
      </AnimatePresence>
   );
};

// Loading component for smoother transitions
const LoadingOverlay = () => (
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

function App() {
   const HeaderWithConditionalRender = () => {
      const location = useLocation();
      const noHeaderPaths = ['/login', '/register'];
      const shouldShowHeader = !noHeaderPaths.includes(location.pathname);

      return (
         <>
            <AnimatePresence>
               {shouldShowHeader && (
                  <motion.div
                     initial={{ y: -100, opacity: 0 }}
                     animate={{ y: 0, opacity: 1 }}
                     exit={{ y: -100, opacity: 0 }}
                     transition={{ duration: 0.3, ease: 'easeOut' }}
                  >
                     <Header />
                  </motion.div>
               )}
            </AnimatePresence>

            {/* FIXED: Added overflow-x-hidden to prevent horizontal scroll during transitions */}
            <main className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 overflow-x-hidden">
               <AnimatedRoutes />
            </main>
         </>
      );
   };

   return (
      <Router>
         {/* FIXED: Added overflow-x-hidden to prevent horizontal scroll during transitions */}
         <div className="App min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 overflow-x-hidden">
            <HeaderWithConditionalRender />
         </div>
      </Router>
   );
}

export default App;
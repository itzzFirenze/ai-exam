import React from 'react';
import { HashRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import "react-datepicker/dist/react-datepicker.css";
import './App.css';
import Header from './components/Common/Header';
import PrivateRoute from './components/PrivateRoute';
import ScrollToTop from './components/ScrollToTop'; // Add this import
import { PageWrapper, AnimatedHeader } from './components/ui/Animations';
import HomePage from './pages/HomePage';
import LoginPage from './pages/Auth/LoginPage';
import RegisterPage from './pages/Auth/RegisterPage';
import EditProfile from './components/Common/EditProfile';
import ForgotPassword from './pages/Auth/ForgotPassword';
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
import StudentRevaluations from './pages/Student/StudentRevaluations';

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
            <Route
               path="/forgot-password"
               element={
                  <PageWrapper variant="auth">
                     <ForgotPassword />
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
               <Route
                  path="edit-profile"
                  element={
                     <PageWrapper variant="dashboard">
                        <EditProfile />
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
               <Route
                  path="revaluation-requests"
                  element={
                     <PageWrapper variant="dashboard">
                        <StudentRevaluations />
                     </PageWrapper>
                  }
               />
               <Route
                  path="edit-profile"
                  element={
                     <PageWrapper variant="dashboard">
                        <EditProfile />
                     </PageWrapper>
                  }
               />
            </Route>
         </Routes>
      </AnimatePresence>
   );
};

const HeaderWithConditionalRender = () => {
   const location = useLocation();
   // Hide header on take exam page
   const shouldShowHeader = !location.pathname.includes('/student/dashboard/take-exam/');
   return (
      <>
         {shouldShowHeader && (
            <AnimatedHeader>
               <Header />
            </AnimatedHeader>
         )}
         <main className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 overflow-x-hidden">
            <AnimatedRoutes />
         </main>
      </>
   );
};

function App() {
   return (
      <Router>
         <div className="App min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 overflow-x-hidden">
            <ScrollToTop /> {/* Add this component */}
            <HeaderWithConditionalRender />
         </div>
      </Router>
   );
}

export default App;
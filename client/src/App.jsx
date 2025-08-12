import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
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

function App() {

   const HeaderWithConditionalRender = () => {
      const location = useLocation();
      const noHeaderPaths = ['/login', '/register'];
      const shouldShowHeader = !noHeaderPaths.includes(location.pathname);

      return (
         <>
            {shouldShowHeader && <Header />}
            <main>
               <Routes>
                  <Route path="/" element={<HomePage />} exact />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />

                  <Route path="/admin/dashboard" element={<PrivateRoute roles={['admin']} />}>
                     <Route index element={<AdminDashboard />} />
                     <Route path="users" element={<AdminUserManagement />} />
                     <Route path="courses" element={<AdminCourseManagement />} />
                     <Route path="subjects" element={<AdminSubjectManagement />} />
                  </Route>

                  <Route path="/teacher/dashboard" element={<PrivateRoute roles={['teacher']} />}>
                     <Route index element={<TeacherDashboard />} />
                     <Route path="question-generation" element={<TeacherQuestionGeneration />} />
                     <Route path="exam-creation" element={<TeacherExamCreation />} />
                     <Route path="results" element={<TeacherResultView />} />
                     <Route path="revaluation-requests" element={<TeacherRevaluationRequests />} />
                  </Route>

                  <Route path="/student/dashboard" element={<PrivateRoute roles={['student']} />}>
                     <Route index element={<StudentDashboard />} />
                     <Route path="my-exams" element={<StudentMyExams />} />
                     <Route path="take-exam/:id" element={<StudentTakeExam />} />
                     <Route path="my-results" element={<StudentMyResults />} />
                     <Route path="exam-results/:attemptId" element={<StudentAttemptDetails />} />
                     <Route path="my-subjects" element={<StudentMySubjects />} />
                  </Route>
               </Routes>
            </main>
         </>
      );
   };


   return (
      <Router>
         <div className="App">
            <HeaderWithConditionalRender />
         </div>
      </Router>
   );
}

export default App;
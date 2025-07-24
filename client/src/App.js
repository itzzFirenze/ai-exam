import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom'; // <--- IMPORT useLocation
import './App.css';
import Header from './components/Common/Header';
import PrivateRoute from './components/PrivateRoute';
import HomePage from './pages/HomePage';
import LoginPage from './pages/Auth/LoginPage';
import RegisterPage from './pages/Auth/RegisterPage';
import AdminDashboard from './pages/Admin/AdminDashboard';
import TeacherDashboard from './pages/Teacher/TeacherDashboard';
import StudentDashboard from './pages/Student/StudentDashboard';

function App() {
  // Create a component that wraps the conditional rendering logic for the Header
  // This is a common pattern when you need access to hooks (like useLocation)
  // that can only be used inside a Router context.
  const HeaderWithConditionalRender = () => {
    const location = useLocation();
    const noHeaderPaths = ['/login', '/register']; // Paths where header should not appear
    const shouldShowHeader = !noHeaderPaths.includes(location.pathname);

    return (
      <>
        {shouldShowHeader && <Header />} {/* Conditionally render the Header */}
        {/* The rest of your main content and routes */}
        <main>
          <Routes>
            <Route path="/" element={<HomePage />} exact />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* --- Protected Routes --- */}
            <Route path="/admin/dashboard" element={<PrivateRoute roles={['admin']} />}>
              <Route path="/admin/dashboard" element={<AdminDashboard />} />
            </Route>

            <Route path="/teacher/dashboard" element={<PrivateRoute roles={['teacher']} />}>
              <Route path="/teacher/dashboard" element={<TeacherDashboard />} />
            </Route>

            <Route path="/student/dashboard" element={<PrivateRoute roles={['student']} />}>
              <Route path="/student/dashboard" element={<StudentDashboard />} />
            </Route>
          </Routes>
        </main>
      </>
    );
  };


  return (
    <Router>
      <div className="App">
        {/* Render the wrapper component here */}
        <HeaderWithConditionalRender />
      </div>
    </Router>
  );
}

export default App;
import React from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';

const HomePage = () => {
  const userLogin = useSelector((state) => state.userLogin);
  const { userInfo } = userLogin;

  return (
    <div>
      <h1>Welcome to the Online Exam Platform!</h1>
      <p>This is the home page.</p>
      <div>
        {userInfo ? (
          <>
            <p>You are logged in as: {userInfo.email}</p>
            {userInfo.role === 'admin' && <Link to="/admin/dashboard">Go to Admin Dashboard</Link>}
            {userInfo.role === 'teacher' && userInfo.isVerified && <Link to="/teacher/dashboard">Go to Teacher Dashboard</Link>}
            {userInfo.role === 'student' && <Link to="/student/dashboard">Go to Student Dashboard</Link>}
            {userInfo.role === 'teacher' && !userInfo.isVerified && <p>Your teacher account is pending verification. Please wait for Admin approval.</p>}
          </>
        ) : (
          <>
            <Link to="/login">Login</Link> | <Link to="/register">Register</Link>
          </>
        )}
      </div>
    </div>
  );
};

export default HomePage;
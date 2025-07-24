import React from 'react';
import { useSelector } from 'react-redux';
import { Navigate, Outlet } from 'react-router-dom';

const PrivateRoute = ({ roles }) => {
  const userLogin = useSelector((state) => state.userLogin);
  const { userInfo } = userLogin;

  if (!userInfo) {
    // Not logged in, redirect to login page
    return <Navigate to="/login" replace />;
  }

  if (roles && !roles.includes(userInfo.role)) {
    // Logged in, but unauthorized role, redirect to a forbidden page or home
    // For now, let's redirect to home or login with a message
    return <Navigate to="/login" replace />; // Or a /forbidden page
  }

  // If user is a teacher but not verified, redirect to login with message
  if (userInfo.role === 'teacher' && !userInfo.isVerified) {
    // Optionally clear userInfo if you want to force re-login after verification
    // dispatch(logout()); // If you want to clear state immediately
    return <Navigate to="/login?message=pending_verification" replace />; // Redirect with a message
  }

  // Logged in and authorized, render child routes
  return <Outlet />;
};

export default PrivateRoute;
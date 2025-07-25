import React from 'react';
import { useSelector } from 'react-redux';
import { Navigate, Outlet } from 'react-router-dom';

const PrivateRoute = ({ roles }) => {
  const userLogin = useSelector((state) => state.userLogin);
  const { userInfo } = userLogin;

  if (!userInfo) {
    return <Navigate to="/login" replace />;
  }

  if (roles && !roles.includes(userInfo.role)) {
    return <Navigate to="/login" replace />;
  }

  // If user is a teacher but not verified, redirect to login with message
  if (userInfo.role === 'teacher' && !userInfo.isVerified) {
    return <Navigate to="/login?message=pending_verification" replace />;
  }

  return <Outlet />;
};

export default PrivateRoute;
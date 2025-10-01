import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { logout } from '../redux/actions/authActions';

const PrivateRoute = ({ roles }) => {
   const dispatch = useDispatch();
   const location = useLocation();
   const userLogin = useSelector((state) => state.userLogin);
   const { userInfo } = userLogin;
   const [isValidating, setIsValidating] = useState(true);
   const [isTokenValid, setIsTokenValid] = useState(true);

   useEffect(() => {
      const validateToken = () => {
         // If no userInfo, skip validation
         if (!userInfo) {
            setIsValidating(false);
            return;
         }

         try {
            const token = localStorage.getItem('token') || userInfo.token;

            if (!token) {
               // No token found, logout user
               dispatch(logout());
               setIsTokenValid(false);
               setIsValidating(false);
               return;
            }

            // Decode JWT token
            const tokenParts = token.split('.');
            if (tokenParts.length !== 3) {
               throw new Error('Invalid token format');
            }

            const payload = JSON.parse(atob(tokenParts[1]));
            const expirationTime = payload.exp * 1000;
            const currentTime = Date.now();

            // Check if token is expired
            if (currentTime >= expirationTime) {
               console.log('Token expired, logging out...');
               dispatch(logout());
               setIsTokenValid(false);
            } else {
               setIsTokenValid(true);
            }
         } catch (error) {
            console.error('Error validating token:', error);
            dispatch(logout());
            setIsTokenValid(false);
         }

         setIsValidating(false);
      };

      validateToken();
   }, [userInfo, dispatch, location.pathname]);

   // Show loading state while validating
   if (isValidating) {
      return (
         <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
            <div className="text-white text-xl">Validating session...</div>
         </div>
      );
   }

   // Redirect if no user info or token is invalid
   if (!userInfo || !isTokenValid) {
      return <Navigate to="/login" replace />;
   }

   // Check role authorization
   if (roles && !roles.includes(userInfo.role)) {
      return <Navigate to="/login" replace />;
   }

   // Check teacher verification status
   if (userInfo.role === 'teacher' && !userInfo.isVerified) {
      return <Navigate to="/login?message=pending_verification" replace />;
   }

   return <Outlet />;
};

export default PrivateRoute;
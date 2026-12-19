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
         if (!userInfo) {
            setIsValidating(false);
            return;
         }

         try {
            const token = userInfo.token || localStorage.getItem('token');

            if (!token) {
               dispatch(logout());
               setIsTokenValid(false);
               setIsValidating(false);
               return;
            }

            // Decode base64url JWT payload
            const tokenParts = token.split('.');
            if (tokenParts.length !== 3) {
               throw new Error('Invalid token format');
            }

            const base64 = tokenParts[1].replace(/-/g, '+').replace(/_/g, '/');
            const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
            const payload = JSON.parse(atob(padded));
            const expirationTime = payload.exp * 1000;
            const currentTime = Date.now();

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

   if (isValidating) {
      return (
         <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
            <div className="text-white text-xl">Validating session...</div>
         </div>
      );
   }

   if (!userInfo || !isTokenValid) {
      return <Navigate to="/login" replace />;
   }

   if (roles && !roles.includes(userInfo.role)) {
      return <Navigate to="/login" replace />;
   }

   if (userInfo.role === 'teacher' && !userInfo.isVerified) {
      return <Navigate to="/login?message=pending_verification" replace />;
   }

   return <Outlet />;
};

export default PrivateRoute;
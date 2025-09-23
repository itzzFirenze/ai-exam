import axios from 'axios';
import {
   USER_LOGIN_REQUEST,
   USER_LOGIN_SUCCESS,
   USER_LOGIN_FAIL,
   USER_LOGOUT,
   USER_REGISTER_REQUEST,
   USER_REGISTER_SUCCESS,
   USER_REGISTER_FAIL,
   CLEAR_AUTH_ERRORS,
   FORGOT_PASSWORD_FAIL,
   FORGOT_PASSWORD_REQUEST,
   FORGOT_PASSWORD_SUCCESS,
   RESET_PASSWORD_FAIL,
   RESET_PASSWORD_REQUEST,
   RESET_PASSWORD_SUCCESS,
   CLEAR_FORGOT_PASSWORD_ERRORS,
   RESET_FORGOT_PASSWORD_STATE,
   UPDATE_PROFILE_FAIL,
   UPDATE_PROFILE_REQUEST,
   UPDATE_PROFILE_SUCCESS,
   CLEAR_UPDATE_PROFILE_ERRORS
} from '../constants/authConstants';

// Clear Auth Errors
export const clearAuthErrors = () => (dispatch) => {
   dispatch({ type: CLEAR_AUTH_ERRORS });
};

// Login User
export const login = (email, password) => async (dispatch) => {
   try {
      dispatch({ type: USER_LOGIN_REQUEST });
      const config = {
         headers: {
            'Content-Type': 'application/json',
         },
      };
      const { data } = await axios.post('/api/auth/login', { email, password }, config);
      dispatch({
         type: USER_LOGIN_SUCCESS,
         payload: data,
      });
      localStorage.setItem('userInfo', JSON.stringify(data));
   } catch (error) {
      dispatch({
         type: USER_LOGIN_FAIL,
         payload:
            error.response && error.response.data.message
               ? error.response.data.message
               : error.message,
      });
   }
};

// Logout User
export const logout = () => (dispatch) => {
   localStorage.removeItem('userInfo');
   dispatch({ type: USER_LOGOUT });
};

// Register User (Student or Teacher)
export const register = (userData, role) => async (dispatch) => {
   try {
      dispatch({ type: USER_REGISTER_REQUEST });
      const config = {
         headers: {
            'Content-Type': 'application/json',
         },
      };
      let url = '';
      if (role === 'student') {
         url = '/api/auth/register/student';
      } else if (role === 'teacher') {
         url = '/api/auth/register/teacher';
      } else {
         throw new Error('Invalid registration role.');
      }
      const { data } = await axios.post(url, userData, config);
      dispatch({
         type: USER_REGISTER_SUCCESS,
         payload: data,
      });
      // For students, auto-login after successful registration
      if (role === 'student' && data.user) {
         dispatch({
            type: USER_LOGIN_SUCCESS,
            payload: data.user,
         });
         localStorage.setItem('userInfo', JSON.stringify(data.user));
      }
   } catch (error) {
      dispatch({
         type: USER_REGISTER_FAIL,
         payload:
            error.response && error.response.data.message
               ? error.response.data.message
               : error.message,
      });
   }
};

// Update User Profile
export const updateProfile = (profileData) => async (dispatch, getState) => {
   try {
      dispatch({ type: UPDATE_PROFILE_REQUEST });
      
      const {
         userLogin: { userInfo },
      } = getState();

      const config = {
         headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${userInfo.token}`,
         },
      };

      const { data } = await axios.put('/api/auth/profile', profileData, config);
      
      dispatch({
         type: UPDATE_PROFILE_SUCCESS,
         payload: data,
      });

      // Update userInfo in localStorage and login state
      const updatedUserInfo = {
         ...userInfo,
         profile: data.profile
      };
      
      dispatch({
         type: USER_LOGIN_SUCCESS,
         payload: updatedUserInfo,
      });
      
      localStorage.setItem('userInfo', JSON.stringify(updatedUserInfo));
      
   } catch (error) {
      dispatch({
         type: UPDATE_PROFILE_FAIL,
         payload:
            error.response && error.response.data.message
               ? error.response.data.message
               : error.message,
      });
   }
};

// Clear Update Profile Errors
export const clearUpdateProfileErrors = () => (dispatch) => {
   dispatch({ type: CLEAR_UPDATE_PROFILE_ERRORS });
};

// Send OTP for Password Reset
export const sendOTP = (email) => async (dispatch) => {
   try {
      dispatch({ type: FORGOT_PASSWORD_REQUEST });
      const config = {
         headers: {
            'Content-Type': 'application/json',
         },
      };
      const { data } = await axios.post('/api/auth/forgot-password', { email }, config);
      dispatch({
         type: FORGOT_PASSWORD_SUCCESS,
         payload: data,
      });
   } catch (error) {
      dispatch({
         type: FORGOT_PASSWORD_FAIL,
         payload:
            error.response && error.response.data.message
               ? error.response.data.message
               : error.message,
      });
   }
};

// Verify OTP and Reset Password
export const verifyOTPAndResetPassword = (email, otp, newPassword) => async (dispatch) => {
   try {
      dispatch({ type: RESET_PASSWORD_REQUEST });
      const config = {
         headers: {
            'Content-Type': 'application/json',
         },
      };
      const { data } = await axios.post('/api/auth/reset-password', { email, otp, newPassword }, config);
      dispatch({
         type: RESET_PASSWORD_SUCCESS,
         payload: data,
      });
   } catch (error) {
      dispatch({
         type: RESET_PASSWORD_FAIL,
         payload:
            error.response && error.response.data.message
               ? error.response.data.message
               : error.message,
      });
   }
};

// Clear Forgot Password Errors
export const clearForgotPasswordErrors = () => (dispatch) => {
   dispatch({ type: CLEAR_FORGOT_PASSWORD_ERRORS });
};

// Complete reset of forgot password state
export const resetForgotPasswordState = () => (dispatch) => {
   dispatch({ type: RESET_FORGOT_PASSWORD_STATE });
};
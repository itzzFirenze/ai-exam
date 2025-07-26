import axios from 'axios';
import {
   USER_LIST_REQUEST,
   USER_LIST_SUCCESS,
   USER_LIST_FAIL,
   USER_DELETE_REQUEST,
   USER_DELETE_SUCCESS,
   USER_DELETE_FAIL,
   TEACHER_VERIFY_REQUEST,
   TEACHER_VERIFY_SUCCESS,
   TEACHER_VERIFY_FAIL,
   STUDENT_PROFILE_LIST_REQUEST,
   STUDENT_PROFILE_LIST_SUCCESS,
   STUDENT_PROFILE_LIST_FAIL,
   STUDENT_PROFILE_LIST_RESET,
} from '../constants/userConstants';
import { USER_LOGOUT } from '../constants/authConstants';

// List all users
export const listUsers = () => async (dispatch, getState) => {
   try {
      dispatch({ type: USER_LIST_REQUEST });

      const {
         userLogin: { userInfo },
      } = getState();

      const config = {
         headers: {
            Authorization: `Bearer ${userInfo.token}`,
         },
      };

      const { data } = await axios.get('/api/users', config);

      dispatch({
         type: USER_LIST_SUCCESS,
         payload: data,
      });
   } catch (error) {
      const message =
         error.response && error.response.data.message
            ? error.response.data.message
            : error.message;
      if (message === 'Not authorized, token failed' || message === 'Access denied. Role \'student\' is not authorized for this action.') {
         dispatch({ type: USER_LOGOUT });
      }
      dispatch({
         type: USER_LIST_FAIL,
         payload: message,
      });
   }
};

// Delete a user
export const deleteUser = (id) => async (dispatch, getState) => {
   try {
      dispatch({ type: USER_DELETE_REQUEST });

      const {
         userLogin: { userInfo },
      } = getState();

      const config = {
         headers: {
            Authorization: `Bearer ${userInfo.token}`,
         },
      };

      await axios.delete(`/api/users/${id}`, config);

      dispatch({
         type: USER_DELETE_SUCCESS,
      });
   } catch (error) {
      const message =
         error.response && error.response.data.message
            ? error.response.data.message
            : error.message;
      if (message === 'Not authorized, token failed' || message === 'Access denied. Role \'student\' is not authorized for this action.') {
         dispatch({ type: USER_LOGOUT });
      }
      dispatch({
         type: USER_DELETE_FAIL,
         payload: message,
      });
   }
};

// Verify a teacher
export const verifyTeacher = (id) => async (dispatch, getState) => {
   try {
      dispatch({ type: TEACHER_VERIFY_REQUEST });

      const {
         userLogin: { userInfo },
      } = getState();

      const config = {
         headers: {
            Authorization: `Bearer ${userInfo.token}`,
         },
      };

      await axios.put(`/api/users/verify-teacher/${id}`, {}, config);

      dispatch({
         type: TEACHER_VERIFY_SUCCESS,
      });
   } catch (error) {
      const message =
         error.response && error.response.data.message
            ? error.response.data.message
            : error.message;
      if (message === 'Not authorized, token failed' || message === 'Access denied. Role \'student\' is not authorized for this action.') {
         dispatch({ type: USER_LOGOUT });
      }
      dispatch({
         type: TEACHER_VERIFY_FAIL,
         payload: message,
      });
   }
};

// List student profiles
export const listStudentProfiles = () => async (dispatch, getState) => {
    try {
        dispatch({ type: 'STUDENT_PROFILE_LIST_REQUEST' });

        const {
            userLogin: { userInfo },
        } = getState();

        const config = {
            headers: {
                Authorization: `Bearer ${userInfo.token}`,
            },
        };

        // Change the URL to the teacher route
        const { data } = await axios.get('/api/teachers/students/all-profiles', config);

        dispatch({
            type: 'STUDENT_PROFILE_LIST_SUCCESS',
            payload: data,
        });
    } catch (error) {
        dispatch({
            type: 'STUDENT_PROFILE_LIST_FAIL',
            payload: error.response?.data?.message || error.message,
        });
    }
};
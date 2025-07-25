import axios from 'axios';
import {
   COURSE_LIST_REQUEST,
   COURSE_LIST_SUCCESS,
   COURSE_LIST_FAIL,
   COURSE_CREATE_REQUEST,
   COURSE_CREATE_SUCCESS,
   COURSE_CREATE_FAIL,
   COURSE_UPDATE_REQUEST,
   COURSE_UPDATE_SUCCESS,
   COURSE_UPDATE_FAIL,
   COURSE_DELETE_REQUEST,
   COURSE_DELETE_SUCCESS,
   COURSE_DELETE_FAIL,
} from '../constants/courseConstants';
import { USER_LOGOUT } from '../constants/authConstants';

// List all courses
export const listCourses = () => async (dispatch, getState) => {
   try {
      dispatch({ type: COURSE_LIST_REQUEST });

      const {
         userLogin: { userInfo },
      } = getState();

      const config = {
         headers: {
            Authorization: `Bearer ${userInfo.token}`,
         },
      };

      const { data } = await axios.get('/api/courses', config);

      dispatch({
         type: COURSE_LIST_SUCCESS,
         payload: data,
      });
   } catch (error) {
      const message =
         error.response && error.response.data.message
            ? error.response.data.message
            : error.message;
      if (message === 'Not authorized, token failed' || message.includes('Access denied')) {
         dispatch({ type: USER_LOGOUT });
      }
      dispatch({
         type: COURSE_LIST_FAIL,
         payload: message,
      });
   }
};

// Create a course
export const createCourse = (course) => async (dispatch, getState) => {
   try {
      dispatch({ type: COURSE_CREATE_REQUEST });

      const {
         userLogin: { userInfo },
      } = getState();

      const config = {
         headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${userInfo.token}`,
         },
      };

      const { data } = await axios.post('/api/courses', course, config);

      dispatch({
         type: COURSE_CREATE_SUCCESS,
         payload: data.course,
      });
   } catch (error) {
      const message =
         error.response && error.response.data.message
            ? error.response.data.message
            : error.message;
      if (message === 'Not authorized, token failed' || message.includes('Access denied')) {
         dispatch({ type: USER_LOGOUT });
      }
      dispatch({
         type: COURSE_CREATE_FAIL,
         payload: message,
      });
   }
};

// Update a course
export const updateCourse = (course) => async (dispatch, getState) => {
   try {
      dispatch({ type: COURSE_UPDATE_REQUEST });

      const {
         userLogin: { userInfo },
      } = getState();

      const config = {
         headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${userInfo.token}`,
         },
      };

      const { data } = await axios.put(`/api/courses/${course._id}`, course, config);

      dispatch({
         type: COURSE_UPDATE_SUCCESS,
         payload: data.course,
      });
   } catch (error) {
      const message =
         error.response && error.response.data.message
            ? error.response.data.message
            : error.message;
      if (message === 'Not authorized, token failed' || message.includes('Access denied')) {
         dispatch({ type: USER_LOGOUT });
      }
      dispatch({
         type: COURSE_UPDATE_FAIL,
         payload: message,
      });
   }
};

// Delete a course
export const deleteCourse = (id) => async (dispatch, getState) => {
   try {
      dispatch({ type: COURSE_DELETE_REQUEST });

      const {
         userLogin: { userInfo },
      } = getState();

      const config = {
         headers: {
            Authorization: `Bearer ${userInfo.token}`,
         },
      };

      await axios.delete(`/api/courses/${id}`, config);

      dispatch({
         type: COURSE_DELETE_SUCCESS,
      });
   } catch (error) {
      const message =
         error.response && error.response.data.message
            ? error.response.data.message
            : error.message;
      if (message === 'Not authorized, token failed' || message.includes('Access denied')) {
         dispatch({ type: USER_LOGOUT });
      }
      dispatch({
         type: COURSE_DELETE_FAIL,
         payload: message,
      });
   }
};
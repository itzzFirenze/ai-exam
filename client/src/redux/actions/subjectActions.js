import axios from 'axios';
import {
  SUBJECT_LIST_REQUEST,
  SUBJECT_LIST_SUCCESS,
  SUBJECT_LIST_FAIL,
  SUBJECT_CREATE_REQUEST,
  SUBJECT_CREATE_SUCCESS,
  SUBJECT_CREATE_FAIL,
  SUBJECT_UPDATE_REQUEST,
  SUBJECT_UPDATE_SUCCESS,
  SUBJECT_UPDATE_FAIL,
  SUBJECT_DELETE_REQUEST,
  SUBJECT_DELETE_SUCCESS,
  SUBJECT_DELETE_FAIL,
  SUBJECT_ASSIGN_TEACHER_REQUEST,
  SUBJECT_ASSIGN_TEACHER_SUCCESS,
  SUBJECT_ASSIGN_TEACHER_FAIL,
  SUBJECT_REMOVE_TEACHER_REQUEST,
  SUBJECT_REMOVE_TEACHER_SUCCESS,
  SUBJECT_REMOVE_TEACHER_FAIL,
  // New student-specific constants
  STUDENT_SUBJECTS_REQUEST,
  STUDENT_SUBJECTS_SUCCESS,
  STUDENT_SUBJECTS_FAIL,
  STUDENT_SUBJECTS_RESET,
  AVAILABLE_SUBJECTS_REQUEST,
  AVAILABLE_SUBJECTS_SUCCESS,
  AVAILABLE_SUBJECTS_FAIL,
  AVAILABLE_SUBJECTS_RESET,
  STUDENT_SUBJECT_UPDATE_REQUEST,
  STUDENT_SUBJECT_UPDATE_SUCCESS,
  STUDENT_SUBJECT_UPDATE_FAIL,
  STUDENT_SUBJECT_UPDATE_RESET,
} from '../constants/subjectConstants';
import { USER_LOGOUT } from '../constants/authConstants';

// List all subjects
export const listSubjects = () => async (dispatch, getState) => {
  try {
    dispatch({ type: SUBJECT_LIST_REQUEST });

    const { userLogin: { userInfo } } = getState();
    const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };

    const { data } = await axios.get('/api/subjects', config);

    dispatch({
      type: SUBJECT_LIST_SUCCESS,
      payload: data,
    });
  } catch (error) {
    const message = error.response && error.response.data.message ? error.response.data.message : error.message;
    if (message === 'Not authorized, token failed' || message.includes('Access denied')) { dispatch({ type: USER_LOGOUT }); }
    dispatch({ type: SUBJECT_LIST_FAIL, payload: message });
  }
};

// Create a subject
export const createSubject = (subject) => async (dispatch, getState) => {
  try {
    dispatch({ type: SUBJECT_CREATE_REQUEST });

    const { userLogin: { userInfo } } = getState();
    const config = { headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userInfo.token}` } };

    const { data } = await axios.post('/api/subjects', subject, config);

    dispatch({
      type: SUBJECT_CREATE_SUCCESS,
      payload: data.subject,
    });
  } catch (error) {
    const message = error.response && error.response.data.message ? error.response.data.message : error.message;
    if (message === 'Not authorized, token failed' || message.includes('Access denied')) { dispatch({ type: USER_LOGOUT }); }
    dispatch({ type: SUBJECT_CREATE_FAIL, payload: message });
  }
};

// Update a subject
export const updateSubject = (subject) => async (dispatch, getState) => {
  try {
    dispatch({ type: SUBJECT_UPDATE_REQUEST });

    const { userLogin: { userInfo } } = getState();
    const config = { headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userInfo.token}` } };

    const { data } = await axios.put(`/api/subjects/${subject._id}`, subject, config);

    dispatch({
      type: SUBJECT_UPDATE_SUCCESS,
      payload: data.subject,
    });
  } catch (error) {
    const message = error.response && error.response.data.message ? error.response.data.message : error.message;
    if (message === 'Not authorized, token failed' || message.includes('Access denied')) { dispatch({ type: USER_LOGOUT }); }
    dispatch({ type: SUBJECT_UPDATE_FAIL, payload: message });
  }
};

// Delete a subject
export const deleteSubject = (id) => async (dispatch, getState) => {
  try {
    dispatch({ type: SUBJECT_DELETE_REQUEST });

    const { userLogin: { userInfo } } = getState();
    const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };

    await axios.delete(`/api/subjects/${id}`, config);

    dispatch({ type: SUBJECT_DELETE_SUCCESS });
  } catch (error) {
    const message = error.response && error.response.data.message ? error.response.data.message : error.message;
    if (message === 'Not authorized, token failed' || message.includes('Access denied')) { dispatch({ type: USER_LOGOUT }); }
    dispatch({ type: SUBJECT_DELETE_FAIL, payload: message });
  }
};

// Assign teacher to subject
export const assignTeacherToSubject = (subjectId, teacherId) => async (dispatch, getState) => {
  try {
    dispatch({ type: SUBJECT_ASSIGN_TEACHER_REQUEST });

    const { userLogin: { userInfo } } = getState();
    const config = { headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userInfo.token}` } };

    const { data } = await axios.put(`/api/subjects/${subjectId}/assign-teacher`, { teacherId }, config);

    dispatch({
      type: SUBJECT_ASSIGN_TEACHER_SUCCESS,
      payload: data.subject,
    });
  } catch (error) {
    const message = error.response && error.response.data.message ? error.response.data.message : error.message;
    if (message === 'Not authorized, token failed' || message.includes('Access denied')) { dispatch({ type: USER_LOGOUT }); }
    dispatch({ type: SUBJECT_ASSIGN_TEACHER_FAIL, payload: message });
  }
};

// Remove teacher from subject
export const removeTeacherFromSubject = (subjectId, teacherId) => async (dispatch, getState) => {
  try {
    dispatch({ type: SUBJECT_REMOVE_TEACHER_REQUEST });

    const { userLogin: { userInfo } } = getState();
    const config = { headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userInfo.token}` } };

    const { data } = await axios.put(`/api/subjects/${subjectId}/remove-teacher`, { teacherId }, config);

    dispatch({
      type: SUBJECT_REMOVE_TEACHER_SUCCESS,
      payload: data.subject,
    });
  } catch (error) {
    const message = error.response && error.response.data.message ? error.response.data.message : error.message;
    if (message === 'Not authorized, token failed' || message.includes('Access denied')) { dispatch({ type: USER_LOGOUT }); }
    dispatch({ type: SUBJECT_REMOVE_TEACHER_FAIL, payload: message });
  }
};

// ===== STUDENT-SPECIFIC SUBJECT ACTIONS =====

// Get student's currently enrolled subjects
export const getStudentSubjects = () => async (dispatch, getState) => {
   try {
      dispatch({ type: STUDENT_SUBJECTS_REQUEST });

      const { userLogin: { userInfo } } = getState();
      const config = {
         headers: {
            Authorization: `Bearer ${userInfo.token}`,
         },
      };

      const { data } = await axios.get('/api/students/subjects', config);

      dispatch({
         type: STUDENT_SUBJECTS_SUCCESS,
         payload: data,
      });
   } catch (error) {
      const message = error.response && error.response.data.message 
         ? error.response.data.message 
         : error.message;
      
      if (message === 'Not authorized, token failed' || message.includes('Access denied')) {
         dispatch({ type: USER_LOGOUT });
      }
      
      dispatch({
         type: STUDENT_SUBJECTS_FAIL,
         payload: message,
      });
   }
};

// Get available subjects for student's course and semester
export const getAvailableSubjects = (courseId, semester) => async (dispatch, getState) => {
   try {
      dispatch({ type: AVAILABLE_SUBJECTS_REQUEST });

      const { userLogin: { userInfo } } = getState();
      const config = {
         headers: {
            Authorization: `Bearer ${userInfo.token}`,
         },
      };

      // Ensure courseId is a string/ID, not an object
      const actualCourseId = courseId && typeof courseId === 'object' ? 
         (courseId._id || courseId.id) : courseId;
      
      // Build query string - only add params if they exist
      let queryString = '';
      if (actualCourseId && semester) {
         queryString = `?course=${actualCourseId}&semester=${semester}`;
      } else if (actualCourseId) {
         queryString = `?course=${actualCourseId}`;
      } else if (semester) {
         queryString = `?semester=${semester}`;
      }
      // If no params, the backend will use student's own course/semester

      console.log('Fetching available subjects with query:', queryString); // Debug log

      const { data } = await axios.get(`/api/students/subjects/available${queryString}`, config);

      dispatch({
         type: AVAILABLE_SUBJECTS_SUCCESS,
         payload: data,
      });
   } catch (error) {
      const message = error.response && error.response.data.message 
         ? error.response.data.message 
         : error.message;
      
      if (message === 'Not authorized, token failed' || message.includes('Access denied')) {
         dispatch({ type: USER_LOGOUT });
      }
      
      dispatch({
         type: AVAILABLE_SUBJECTS_FAIL,
         payload: message,
      });
   }
};

// Update student's subject selection
export const updateStudentSubjects = (subjectIds) => async (dispatch, getState) => {
   try {
      dispatch({ type: STUDENT_SUBJECT_UPDATE_REQUEST });

      const { userLogin: { userInfo } } = getState();
      const config = {
         headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${userInfo.token}`,
         },
      };

      const { data } = await axios.put('/api/students/subjects', { subjectIds }, config);

      dispatch({
         type: STUDENT_SUBJECT_UPDATE_SUCCESS,
         payload: data,
      });
   } catch (error) {
      const message = error.response && error.response.data.message 
         ? error.response.data.message 
         : error.message;
      
      if (message === 'Not authorized, token failed' || message.includes('Access denied')) {
         dispatch({ type: USER_LOGOUT });
      }
      
      dispatch({
         type: STUDENT_SUBJECT_UPDATE_FAIL,
         payload: message,
      });
   }
};
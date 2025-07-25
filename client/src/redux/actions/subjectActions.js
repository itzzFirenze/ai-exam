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
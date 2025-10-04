import axios from 'axios';
import {
   QUESTION_GENERATE_REQUEST,
   QUESTION_GENERATE_SUCCESS,
   QUESTION_GENERATE_FAIL,
   QUESTION_SET_LIST_REQUEST,
   QUESTION_SET_LIST_SUCCESS,
   QUESTION_SET_LIST_FAIL,
   QUESTION_SET_DETAILS_REQUEST,
   QUESTION_SET_DETAILS_SUCCESS,
   QUESTION_SET_DETAILS_FAIL,
   QUESTION_SET_DELETE_REQUEST,
   QUESTION_SET_DELETE_SUCCESS,
   QUESTION_SET_DELETE_FAIL,
   QUESTION_UPDATE_REQUEST,
   QUESTION_UPDATE_SUCCESS,
   QUESTION_UPDATE_FAIL,
   QUESTION_DELETE_REQUEST,
   QUESTION_DELETE_SUCCESS,
   QUESTION_DELETE_FAIL,
   QUESTION_CREATE_REQUEST,
   QUESTION_CREATE_SUCCESS,
   QUESTION_CREATE_FAIL,
} from '../constants/questionConstants';
import { USER_LOGOUT } from '../constants/authConstants';

// Generate questions from PDF notes
export const generateQuestions = (subjectId, moduleName, numberOfQuestions, pdfFile) => async (dispatch, getState) => {
   try {
      dispatch({ type: QUESTION_GENERATE_REQUEST });

      const { userLogin: { userInfo } } = getState();

      const formData = new FormData();
      formData.append('moduleName', moduleName);
      formData.append('numberOfQuestions', numberOfQuestions);
      formData.append('pdfNotes', pdfFile);

      const config = {
         headers: {
            'Content-Type': 'multipart/form-data',
            Authorization: `Bearer ${userInfo.token}`,
         },
      };

      const { data } = await axios.post(`/api/teachers/subjects/${subjectId}/generate-questions`, formData, config);

      dispatch({
         type: QUESTION_GENERATE_SUCCESS,
         payload: data.questionSet,
      });
   } catch (error) {
      const message = error.response && error.response.data.message ? error.response.data.message : error.message;
      if (message === 'Not authorized, token failed' || message.includes('Access denied')) { dispatch({ type: USER_LOGOUT }); }
      dispatch({
         type: QUESTION_GENERATE_FAIL,
         payload: message,
      });
   }
};

// List all question sets for the logged-in teacher
export const listQuestionSets = () => async (dispatch, getState) => {
   try {
      dispatch({ type: QUESTION_SET_LIST_REQUEST });

      const { userLogin: { userInfo } } = getState();
      const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };

      const { data } = await axios.get('/api/teachers/question-sets', config);

      dispatch({
         type: QUESTION_SET_LIST_SUCCESS,
         payload: data,
      });
   } catch (error) {
      const message = error.response && error.response.data.message ? error.response.data.message : error.message;
      if (message === 'Not authorized, token failed' || message.includes('Access denied')) { dispatch({ type: USER_LOGOUT }); }
      dispatch({
         type: QUESTION_SET_LIST_FAIL,
         payload: message,
      });
   }
};

// Get details of a specific question set
export const getQuestionSetDetails = (setId) => async (dispatch, getState) => {
   try {
      dispatch({ type: QUESTION_SET_DETAILS_REQUEST });

      const { userLogin: { userInfo } } = getState();
      const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };

      const { data } = await axios.get(`/api/teachers/question-sets/${setId}`, config);

      dispatch({
         type: QUESTION_SET_DETAILS_SUCCESS,
         payload: data,
      });
   } catch (error) {
      const message = error.response && error.response.data.message ? error.response.data.message : error.message;
      if (message === 'Not authorized, token failed' || message.includes('Access denied')) { dispatch({ type: USER_LOGOUT }); }
      dispatch({
         type: QUESTION_SET_DETAILS_FAIL,
         payload: message,
      });
   }
};

// Delete a question set
export const deleteQuestionSet = (id) => async (dispatch, getState) => {
   try {
      dispatch({ type: QUESTION_SET_DELETE_REQUEST });

      const { userLogin: { userInfo } } = getState();
      const config = {
         headers: {
            Authorization: `Bearer ${userInfo.token}`
         }
      };

      await axios.delete(`/api/teachers/question-sets/${id}`, config);

      dispatch({
         type: QUESTION_SET_DELETE_SUCCESS,
      });
   } catch (error) {
      const message = error.response && error.response.data.message
         ? error.response.data.message
         : error.message;

      if (message === 'Not authorized, token failed' || message.includes('Access denied')) {
         dispatch({ type: USER_LOGOUT });
      }

      dispatch({
         type: QUESTION_SET_DELETE_FAIL,
         payload: message,
      });
   }
};

// Update a question within a question set
export const updateQuestion = (setId, questionId, questionData) => async (dispatch, getState) => {
   try {
      dispatch({ type: QUESTION_UPDATE_REQUEST });

      const { userLogin: { userInfo } } = getState();
      const config = { headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userInfo.token}` } };

      const { data } = await axios.put(`/api/teachers/question-sets/${setId}/questions/${questionId}`, questionData, config);

      dispatch({
         type: QUESTION_UPDATE_SUCCESS,
         payload: data.question,
      });
   } catch (error) {
      const message = error.response && error.response.data.message ? error.response.data.message : error.message;
      if (message === 'Not authorized, token failed' || message.includes('Access denied')) { dispatch({ type: USER_LOGOUT }); }
      dispatch({
         type: QUESTION_UPDATE_FAIL,
         payload: message,
      });
   }
};

// Delete a question from a question set
export const deleteQuestion = (setId, questionId) => async (dispatch, getState) => {
   try {
      dispatch({ type: QUESTION_DELETE_REQUEST });

      const { userLogin: { userInfo } } = getState();
      const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };

      await axios.delete(`/api/teachers/question-sets/${setId}/questions/${questionId}`, config);

      dispatch({ type: QUESTION_DELETE_SUCCESS });
   } catch (error) {
      const message = error.response && error.response.data.message ? error.response.data.message : error.message;
      if (message === 'Not authorized, token failed' || message.includes('Access denied')) { dispatch({ type: USER_LOGOUT }); }
      dispatch({ type: QUESTION_DELETE_FAIL, payload: message });
   }
};

// Create a new question in a question set
export const createQuestion = (setId, questionData) => async (dispatch, getState) => {
   try {
      dispatch({ type: QUESTION_CREATE_REQUEST });

      const { userLogin: { userInfo } } = getState();
      const config = {
         headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${userInfo.token}`
         }
      };

      const { data } = await axios.post(
         `/api/teachers/question-sets/${setId}/questions`,
         questionData,
         config
      );

      dispatch({
         type: QUESTION_CREATE_SUCCESS,
         payload: data.question,
      });
   } catch (error) {
      const message = error.response && error.response.data.message
         ? error.response.data.message
         : error.message;
      if (message === 'Not authorized, token failed' || message.includes('Access denied')) {
         dispatch({ type: USER_LOGOUT });
      }
      dispatch({
         type: QUESTION_CREATE_FAIL,
         payload: message,
      });
   }
};
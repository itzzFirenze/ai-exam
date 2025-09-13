import axios from 'axios';
import {
   REVALUATION_LIST_REQUEST,
   REVALUATION_LIST_SUCCESS,
   REVALUATION_LIST_FAIL,
   REVALUATION_REVIEW_REQUEST,
   REVALUATION_REVIEW_SUCCESS,
   REVALUATION_REVIEW_FAIL,
   REVALUATION_APPLY_REQUEST,
   REVALUATION_APPLY_SUCCESS,
   REVALUATION_APPLY_FAIL,
   MY_REVALUATIONS_REQUEST,
   MY_REVALUATIONS_SUCCESS,
   MY_REVALUATIONS_FAIL,
} from '../constants/revaluationConstants';
import { USER_LOGOUT } from '../constants/authConstants';

// Teacher: List all revaluation requests relevant to the logged-in teacher
export const listRevaluationRequests = () => async (dispatch, getState) => {
   try {
      dispatch({ type: REVALUATION_LIST_REQUEST });

      const { userLogin: { userInfo } } = getState();
      const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };

      const { data } = await axios.get('/api/teachers/revaluations', config);

      dispatch({
         type: REVALUATION_LIST_SUCCESS,
         payload: data,
      });
   } catch (error) {
      const message = error.response && error.response.data.message ? error.response.data.message : error.message;
      if (message === 'Not authorized, token failed' || message.includes('Access denied')) { dispatch({ type: USER_LOGOUT }); }
      dispatch({ type: REVALUATION_LIST_FAIL, payload: message });
   }
};

// Teacher: Review a specific revaluation request
export const reviewRevaluationRequest = (revaluationId, newScore, teacherComments, status) => async (dispatch, getState) => {
   try {
      dispatch({ type: REVALUATION_REVIEW_REQUEST });

      const { userLogin: { userInfo } } = getState();
      const config = { headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userInfo.token}` } };

      const { data } = await axios.put(`/api/teachers/revaluations/${revaluationId}/review`, { newScore, teacherComments, status }, config);

      dispatch({
         type: REVALUATION_REVIEW_SUCCESS,
         payload: data.revaluation,
      });
   } catch (error) {
      const message = error.response && error.response.data.message ? error.response.data.message : error.message;
      if (message === 'Not authorized, token failed' || message.includes('Access denied')) { dispatch({ type: USER_LOGOUT }); }
      dispatch({ type: REVALUATION_REVIEW_FAIL, payload: message });
   }
};

// Student: Apply for revaluation
export const applyForRevaluation = (attemptId, requestDescription, questionInAttemptId) => async (dispatch, getState) => {
   try {
      dispatch({ type: REVALUATION_APPLY_REQUEST });

      const { userLogin: { userInfo } } = getState();
      const config = {
         headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${userInfo.token}`,
         },
      };

      const { data } = await axios.post(`/api/students/results/${attemptId}/revaluate`, { requestDescription, questionInAttemptId }, config);

      dispatch({
         type: REVALUATION_APPLY_SUCCESS,
         payload: data.revaluationRequest,
      });
   } catch (error) {
      const message = error.response && error.response.data.message ? error.response.data.message : error.message;
      if (message === 'Not authorized, token failed' || message.includes('Access denied')) { dispatch({ type: USER_LOGOUT }); }
      dispatch({
         type: REVALUATION_APPLY_FAIL,
         payload: message,
      });
   }
};

// Student: Get all my revaluation requests
export const getAllMyRevaluations = () => async (dispatch, getState) => {
   try {
      dispatch({ type: MY_REVALUATIONS_REQUEST });

      const { userLogin: { userInfo } } = getState();
      const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };

      const { data } = await axios.get('/api/students/revaluations', config);

      dispatch({
         type: MY_REVALUATIONS_SUCCESS,
         payload: data,
      });
   } catch (error) {
      const message = error.response && error.response.data.message ? error.response.data.message : error.message;
      if (message === 'Not authorized, token failed' || message.includes('Access denied')) { 
         dispatch({ type: USER_LOGOUT }); 
      }
      dispatch({ 
         type: MY_REVALUATIONS_FAIL, 
         payload: message 
      });
   }
};
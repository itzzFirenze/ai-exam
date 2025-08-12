import axios from 'axios';
import {
   EXAM_LIST_MY_REQUEST,
   EXAM_LIST_MY_SUCCESS,
   EXAM_LIST_MY_FAIL,
   EXAM_CREATE_REQUEST,
   EXAM_CREATE_SUCCESS,
   EXAM_CREATE_FAIL,
   EXAM_DETAILS_REQUEST,
   EXAM_DETAILS_SUCCESS,
   EXAM_DETAILS_FAIL,
   EXAM_UPDATE_REQUEST,
   EXAM_UPDATE_SUCCESS,
   EXAM_UPDATE_FAIL,
   EXAM_DELETE_REQUEST,
   EXAM_DELETE_SUCCESS,
   EXAM_DELETE_FAIL,
   EXAM_ATTEMPT_CREATE_REQUEST,
   EXAM_ATTEMPT_CREATE_SUCCESS,
   EXAM_ATTEMPT_CREATE_FAIL,
   EXAM_ATTEMPT_CREATE_RESET,
   EXAM_ATTEMPT_LIST_MY_REQUEST,
   EXAM_ATTEMPT_LIST_MY_SUCCESS,
   EXAM_ATTEMPT_LIST_MY_FAIL,
   EXAM_ATTEMPT_DETAILS_REQUEST,
   EXAM_ATTEMPT_DETAILS_SUCCESS,
   EXAM_ATTEMPT_DETAILS_FAIL,
   EXAM_ALLOCATED_LIST_REQUEST,
   EXAM_ALLOCATED_LIST_SUCCESS,
   EXAM_ALLOCATED_LIST_FAIL,
   REVALUATION_REQUEST_CREATE_REQUEST,
   REVALUATION_REQUEST_CREATE_SUCCESS,
   REVALUATION_REQUEST_CREATE_FAIL,
   REVALUATION_REQUEST_CREATE_RESET,
   EXAM_PUBLISH_REQUEST,
   EXAM_PUBLISH_SUCCESS,
   EXAM_PUBLISH_FAIL,
   EXAM_PUBLISH_RESET,
   EXAM_ATTEMPTS_BY_EXAM_REQUEST,
   EXAM_ATTEMPTS_BY_EXAM_SUCCESS,
   EXAM_ATTEMPTS_BY_EXAM_FAIL,
   EXAM_ATTEMPTS_BY_EXAM_RESET,
   EXAM_ATTEMPTS_ALL_LIST_REQUEST,
   EXAM_ATTEMPTS_ALL_LIST_SUCCESS,
   EXAM_ATTEMPTS_ALL_LIST_FAIL,
} from '../constants/examConstants';
import { USER_LOGOUT } from '../constants/authConstants';

// Teacher: List exams created by the logged-in teacher
export const listMyExams = () => async (dispatch, getState) => {
   try {
      dispatch({ type: EXAM_LIST_MY_REQUEST });

      const { userLogin: { userInfo } } = getState();
      const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };

      const { data } = await axios.get('/api/teachers/my-exams', config);

      dispatch({
         type: EXAM_LIST_MY_SUCCESS,
         payload: data,
      });
   } catch (error) {
      const message = error.response && error.response.data.message ? error.response.data.message : error.message;
      if (message === 'Not authorized, token failed' || message.includes('Access denied')) { dispatch({ type: USER_LOGOUT }); }
      dispatch({ type: EXAM_LIST_MY_FAIL, payload: message });
   }
};

// Teacher: Create a new exam
export const createExam = (examData) => async (dispatch, getState) => {
   try {
      dispatch({ type: EXAM_CREATE_REQUEST });

      const { userLogin: { userInfo } } = getState();
      const config = { headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userInfo.token}` } };

      const { data } = await axios.post('/api/teachers/exams', examData, config);

      dispatch({
         type: EXAM_CREATE_SUCCESS,
         payload: data.exam,
      });
   } catch (error) {
      const message = error.response && error.response.data.message ? error.response.data.message : error.message;
      if (message === 'Not authorized, token failed' || message.includes('Access denied')) { dispatch({ type: USER_LOGOUT }); }
      dispatch({ type: EXAM_CREATE_FAIL, payload: message });
   }
};

// Teacher/Student: Get exam details
export const getExamDetails = (id) => async (dispatch, getState) => {
   try {
      dispatch({ type: EXAM_DETAILS_REQUEST });

      const { userLogin: { userInfo } } = getState();
      const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };

      let url = `/api/students/exams/${id}`;

      if (userInfo.role === 'teacher') {
         url = `/api/teachers/exams/${id}`;
      }

      const { data } = await axios.get(url, config);

      dispatch({
         type: EXAM_DETAILS_SUCCESS,
         payload: data,
      });
   } catch (error) {
      const message = error.response && error.response.data.message ? error.response.data.message : error.message;
      if (message === 'Not authorized, token failed' || message.includes('Access denied')) { dispatch({ type: USER_LOGOUT }); }
      dispatch({ type: EXAM_DETAILS_FAIL, payload: message });
   }
};

// Teacher: Update an exam
export const updateExam = (examId, examData) => async (dispatch, getState) => {
   try {
      dispatch({ type: EXAM_UPDATE_REQUEST });
      const { userLogin: { userInfo } } = getState();
      const config = {
         headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${userInfo.token}`
         }
      };

      const { data } = await axios.put(`/api/teachers/exams/${examId}`, examData, config);

      dispatch({
         type: EXAM_UPDATE_SUCCESS,
         payload: data.exam,
      });
   } catch (error) {
      const message = error.response && error.response.data.message
         ? error.response.data.message
         : error.message;
      if (message === 'Not authorized, token failed' || message.includes('Access denied')) {
         dispatch({ type: USER_LOGOUT });
      }
      dispatch({ type: EXAM_UPDATE_FAIL, payload: message });
   }
};

// Teacher: Delete an exam
export const deleteExam = (id) => async (dispatch, getState) => {
   try {
      dispatch({ type: EXAM_DELETE_REQUEST });

      const { userLogin: { userInfo } } = getState();
      const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };

      await axios.delete(`/api/teachers/exams/${id}`, config);

      dispatch({ type: EXAM_DELETE_SUCCESS });
   } catch (error) {
      const message = error.response && error.response.data.message ? error.response.data.message : error.message;
      if (message === 'Not authorized, token failed' || message.includes('Access denied')) { dispatch({ type: USER_LOGOUT }); }
      dispatch({ type: EXAM_DELETE_FAIL, payload: message });
   }
};

// Teacher: Publish an exam
export const publishExam = (examId) => async (dispatch, getState) => {
   try {
      dispatch({ type: EXAM_PUBLISH_REQUEST });

      const { userLogin: { userInfo } } = getState();
      const config = {
         headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${userInfo.token}`
         }
      };

      const { data } = await axios.put(`/api/teachers/exams/${examId}/publish`, {}, config);

      dispatch({
         type: EXAM_PUBLISH_SUCCESS,
         payload: data.exam,
      });
   } catch (error) {
      const message = error.response && error.response.data.message ? error.response.data.message : error.message;
      if (message === 'Not authorized, token failed' || message.includes('Access denied')) { dispatch({ type: USER_LOGOUT }); }
      dispatch({ type: EXAM_PUBLISH_FAIL, payload: message });
   }
};

// Student: Submit an exam attempt
export const submitExamAttempt = (examId, answers, startTime) => async (dispatch, getState) => {
   try {
      dispatch({ type: EXAM_ATTEMPT_CREATE_REQUEST });

      const { userLogin: { userInfo } } = getState();
      const config = {
         headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${userInfo.token}`,
         },
      };

      const { data } = await axios.post(`/api/students/exams/${examId}/submit`, { answers, startTime }, config);

      dispatch({
         type: EXAM_ATTEMPT_CREATE_SUCCESS,
         payload: data,
      });
      localStorage.setItem('lastAttemptInfo', JSON.stringify(data));
   } catch (error) {
      const message = error.response && error.response.data.message ? error.response.data.message : error.message;
      if (message === 'Not authorized, token failed' || message.includes('Access denied')) { dispatch({ type: USER_LOGOUT }); }
      dispatch({
         type: EXAM_ATTEMPT_CREATE_FAIL,
         payload: message,
      });
   }
};

// Student: List their own exam attempts/results
export const listMyExamAttempts = () => async (dispatch, getState) => {
   try {
      dispatch({ type: EXAM_ATTEMPT_LIST_MY_REQUEST });

      const { userLogin: { userInfo } } = getState();
      const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };

      const { data } = await axios.get('/api/students/results', config);

      dispatch({
         type: EXAM_ATTEMPT_LIST_MY_SUCCESS,
         payload: data,
      });
   } catch (error) {
      const message = error.response && error.response.data.message ? error.response.data.message : error.message;
      if (message === 'Not authorized, token failed' || message.includes('Access denied')) { dispatch({ type: USER_LOGOUT }); }
      dispatch({
         type: EXAM_ATTEMPT_LIST_MY_FAIL,
         payload: message,
      });
   }
};

// Student: Get details of a specific exam attempt/result
export const getMyExamAttemptDetails = (attemptId) => async (dispatch, getState) => {
   try {
      dispatch({ type: EXAM_ATTEMPT_DETAILS_REQUEST });

      const { userLogin: { userInfo } } = getState();
      const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };

      const { data } = await axios.get(`/api/students/results/${attemptId}`, config);

      dispatch({
         type: EXAM_ATTEMPT_DETAILS_SUCCESS,
         payload: data,
      });
   } catch (error) {
      const message = error.response && error.response.data.message ? error.response.data.message : error.message;
      if (message === 'Not authorized, token failed' || message.includes('Access denied')) { dispatch({ type: USER_LOGOUT }); }
      dispatch({
         type: EXAM_ATTEMPT_DETAILS_FAIL,
         payload: message,
      });
   }
};

// Student: List exams allocated to them
export const listAllocatedExams = () => async (dispatch, getState) => {
   try {
      dispatch({ type: EXAM_ALLOCATED_LIST_REQUEST });

      const { userLogin: { userInfo } } = getState();

      const config = {
         headers: {
            Authorization: `Bearer ${userInfo.token}`,
         },
      };

      const { data } = await axios.get('/api/students/exams', config);

      dispatch({
         type: EXAM_ALLOCATED_LIST_SUCCESS,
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
         type: EXAM_ALLOCATED_LIST_FAIL,
         payload: message,
      });
   }
};

// Student: Get details of a specific exam
export const getExamDetailsForStudent = (id) => async (dispatch, getState) => {
   try {
      dispatch({ type: EXAM_DETAILS_REQUEST });

      const { userLogin: { userInfo } } = getState();
      const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };

      const { data } = await axios.get(`/api/students/exams/${id}`, config);

      dispatch({
         type: EXAM_DETAILS_SUCCESS,
         payload: data,
      });
   } catch (error) {
      const message = error.response && error.response.data.message ? error.response.data.message : error.message;
      if (message === 'Not authorized, token failed' || message.includes('Access denied')) { dispatch({ type: USER_LOGOUT }); }
      dispatch({
         type: EXAM_DETAILS_FAIL,
         payload: message,
      });
   }
};

// @desc    Student applies for revaluation of a specific question in an exam attempt
// @param   attemptId: The ID of the exam attempt
// @param   requestData: { questionInAttemptId: '...', requestDescription: '...' }
export const applyForRevaluation = (attemptId, requestData) => async (dispatch, getState) => {
   try {
      dispatch({ type: REVALUATION_REQUEST_CREATE_REQUEST });

      const { userLogin: { userInfo } } = getState();
      const config = {
         headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${userInfo.token}`,
         },
      };

      const { data } = await axios.post(`/api/students/results/${attemptId}/revaluate`, requestData, config);

      dispatch({
         type: REVALUATION_REQUEST_CREATE_SUCCESS,
         payload: data,
      });

      dispatch(getMyExamAttemptDetails(attemptId));
   } catch (error) {
      const message = error.response && error.response.data.message ? error.response.data.message : error.message;
      if (message === 'Not authorized, token failed' || message.includes('Access denied')) { dispatch({ type: USER_LOGOUT }); }
      dispatch({
         type: REVALUATION_REQUEST_CREATE_FAIL,
         payload: message,
      });
   }
};


// Teacher: Get all exam attempts for a specific exam
export const listExamAttemptsByExamForTeacher = (examId) => async (dispatch, getState) => {
   try {
      dispatch({ type: EXAM_ATTEMPTS_BY_EXAM_REQUEST });

      const { userLogin: { userInfo } } = getState();
      const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };

      const { data } = await axios.get(`/api/teachers/exams/${examId}/attempts`, config);

      const transformedData = data.map(attempt => ({
         ...attempt,
         exam: {
            ...attempt.exam,
            questions: attempt.exam.questionSet?.questions || [],
            totalMarks: attempt.exam.totalMarks,
            timeLimit: attempt.exam.durationMinutes
         },
         answers: attempt.answers?.map(answer => ({
            questionId: answer.question?._id || answer.questionId,
            selectedOption: answer.selectedOption,
            isCorrect: answer.isCorrect
         })) || []
      }));

      dispatch({
         type: EXAM_ATTEMPTS_BY_EXAM_SUCCESS,
         payload: transformedData,
      });
   } catch (error) {
      const message = error.response && error.response.data.message ? error.response.data.message : error.message;
      if (message === 'Not authorized, token failed' || message.includes('Access denied')) {
         dispatch({ type: USER_LOGOUT });
      }
      dispatch({
         type: EXAM_ATTEMPTS_BY_EXAM_FAIL,
         payload: message,
      });
   }
};

// Teacher: Get all exam attempts for all exams by a teacher
export const listAllExamAttemptsForTeacher = () => async (dispatch, getState) => {
    try {
        dispatch({ type: EXAM_ATTEMPTS_ALL_LIST_REQUEST });

        const { userLogin: { userInfo } } = getState();
        const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };

        const { data } = await axios.get('/api/teachers/results', config);

        const transformedData = data.map(attempt => ({
            ...attempt,
            exam: {
                ...attempt.exam,
                questions: attempt.exam.questionSet?.questions || [],
                totalMarks: attempt.exam.totalMarks,
                timeLimit: attempt.exam.durationMinutes
            },
            answers: attempt.answers?.map(answer => ({
                questionId: answer.question?._id || answer.questionId,
                selectedOption: answer.studentSelectedOption,
                isCorrect: answer.isCorrect
            })) || []
        }));

        dispatch({
            type: EXAM_ATTEMPTS_ALL_LIST_SUCCESS,
            payload: transformedData,
        });
    } catch (error) {
        const message = error.response && error.response.data.message ? error.response.data.message : error.message;
        if (message === 'Not authorized, token failed' || message.includes('Access denied')) {
            dispatch({ type: USER_LOGOUT });
        }
        dispatch({
            type: EXAM_ATTEMPTS_ALL_LIST_FAIL,
            payload: message,
        });
    }
};
import {
   EXAM_LIST_MY_REQUEST,
   EXAM_LIST_MY_SUCCESS,
   EXAM_LIST_MY_FAIL,
   EXAM_LIST_MY_RESET,
   EXAM_CREATE_REQUEST,
   EXAM_CREATE_SUCCESS,
   EXAM_CREATE_FAIL,
   EXAM_CREATE_RESET,
   EXAM_DETAILS_REQUEST,
   EXAM_DETAILS_SUCCESS,
   EXAM_DETAILS_FAIL,
   EXAM_DETAILS_RESET,
   EXAM_UPDATE_REQUEST,
   EXAM_UPDATE_SUCCESS,
   EXAM_UPDATE_FAIL,
   EXAM_UPDATE_RESET,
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
   EXAM_ATTEMPT_LIST_MY_RESET,
   EXAM_ATTEMPT_DETAILS_REQUEST,
   EXAM_ATTEMPT_DETAILS_SUCCESS,
   EXAM_ATTEMPT_DETAILS_FAIL,
   EXAM_ATTEMPT_DETAILS_RESET,
   EXAM_ALLOCATED_LIST_REQUEST,
   EXAM_ALLOCATED_LIST_SUCCESS,
   EXAM_ALLOCATED_LIST_FAIL,
   EXAM_ALLOCATED_LIST_RESET,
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
   EXAM_ATTEMPTS_ALL_LIST_RESET,
   CLEAR_AUTH_ERRORS
} from '../constants/examConstants';

// Teacher: List exams created by teacher
export const examListMyReducer = (state = { exams: [] }, action) => {
   switch (action.type) {
      case EXAM_LIST_MY_REQUEST:
         return { loading: true, exams: [] };
      case EXAM_LIST_MY_SUCCESS:
         return { loading: false, exams: action.payload };
      case EXAM_LIST_MY_FAIL:
         return { loading: false, error: action.payload };
      case EXAM_LIST_MY_RESET:
         return { exams: [] };
      case CLEAR_AUTH_ERRORS:
         return { ...state, error: null };
      default:
         return state;
   }
};

// Teacher: Create exam
export const examCreateReducer = (state = {}, action) => {
   switch (action.type) {
      case EXAM_CREATE_REQUEST:
         return { loading: true };
      case EXAM_CREATE_SUCCESS:
         return { loading: false, success: true, exam: action.payload };
      case EXAM_CREATE_FAIL:
         return { loading: false, error: action.payload };
      case EXAM_CREATE_RESET:
         return {};
      case CLEAR_AUTH_ERRORS:
         return { ...state, error: null };
      default:
         return state;
   }
};

// Teacher/Student: Exam details for taking/viewing
export const examDetailsReducer = (state = { exam: {} }, action) => {
   switch (action.type) {
      case EXAM_DETAILS_REQUEST:
         return { loading: true, ...state };
      case EXAM_DETAILS_SUCCESS:
         return { loading: false, exam: action.payload };
      case EXAM_DETAILS_FAIL:
         return { loading: false, error: action.payload };
      case EXAM_DETAILS_RESET:
         return { exam: {} };
      default:
         return state;
   }
};

// Teacher: Update exam
export const examUpdateReducer = (state = { exam: {} }, action) => {
   switch (action.type) {
      case EXAM_UPDATE_REQUEST:
         return { loading: true };
      case EXAM_UPDATE_SUCCESS:
         return { loading: false, success: true, exam: action.payload };
      case EXAM_UPDATE_FAIL:
         return { loading: false, error: action.payload };
      case EXAM_UPDATE_RESET:
         return { exam: {} };
      case CLEAR_AUTH_ERRORS:
         return { ...state, error: null };
      default:
         return state;
   }
};

// Teacher: Delete exam
export const examDeleteReducer = (state = {}, action) => {
   switch (action.type) {
      case EXAM_DELETE_REQUEST:
         return { loading: true };
      case EXAM_DELETE_SUCCESS:
         return { loading: false, success: true };
      case EXAM_DELETE_FAIL:
         return { loading: false, error: action.payload };
      case CLEAR_AUTH_ERRORS:
         return { ...state, error: null };
      default:
         return state;
   }
};

// Student: Create exam attempt
export const examAttemptCreateReducer = (state = {}, action) => {
   switch (action.type) {
      case EXAM_ATTEMPT_CREATE_REQUEST:
         return { loading: true };
      case EXAM_ATTEMPT_CREATE_SUCCESS:
         return { loading: false, success: true, attemptInfo: action.payload };
      case EXAM_ATTEMPT_CREATE_FAIL:
         return { loading: false, error: action.payload };
      case EXAM_ATTEMPT_CREATE_RESET:
         return {};
      default:
         return state;
   }
};

// Student: List their exam attempts/results
export const examAttemptListMyReducer = (state = { attempts: [] }, action) => {
   switch (action.type) {
      case EXAM_ATTEMPT_LIST_MY_REQUEST:
         return { loading: true, attempts: [] };
      case EXAM_ATTEMPT_LIST_MY_SUCCESS:
         return { loading: false, attempts: action.payload };
      case EXAM_ATTEMPT_LIST_MY_FAIL:
         return { loading: false, error: action.payload };
      case EXAM_ATTEMPT_LIST_MY_RESET:
         return { attempts: [] };
      default:
         return state;
   }
};

// Student: Get details of a specific exam attempt/result
export const examAttemptDetailsReducer = (state = { attempt: {} }, action) => {
   switch (action.type) {
      case EXAM_ATTEMPT_DETAILS_REQUEST:
         return { loading: true, ...state };
      case EXAM_ATTEMPT_DETAILS_SUCCESS:
         return { loading: false, attempt: action.payload };
      case EXAM_ATTEMPT_DETAILS_FAIL:
         return { loading: false, error: action.payload };
      case EXAM_ATTEMPT_DETAILS_RESET:
         return { attempt: {} };
      default:
         return state;
   }
};

// Student: List exams allocated to them
export const allocatedExamsListReducer = (state = { exams: [] }, action) => {
   switch (action.type) {
      case EXAM_ALLOCATED_LIST_REQUEST:
         return { loading: true, exams: [] };
      case EXAM_ALLOCATED_LIST_SUCCESS:
         return { loading: false, exams: action.payload };
      case EXAM_ALLOCATED_LIST_FAIL:
         return { loading: false, error: action.payload };
      case EXAM_ALLOCATED_LIST_RESET:
         return { exams: [] };
      default:
         return state;
   }
};

// Student: Create revaluation request for an exam attempt
export const revaluationRequestCreateReducer = (state = {}, action) => {
   switch (action.type) {
      case REVALUATION_REQUEST_CREATE_REQUEST:
         return { loading: true };
      case REVALUATION_REQUEST_CREATE_SUCCESS:
         return { loading: false, success: true, revaluation: action.payload };
      case REVALUATION_REQUEST_CREATE_FAIL:
         return { loading: false, error: action.payload };
      case REVALUATION_REQUEST_CREATE_RESET:
         return {};
      default:
         return state;
   }
};

// Teacher: Publish exam
export const examPublishReducer = (state = {}, action) => {
   switch (action.type) {
      case EXAM_PUBLISH_REQUEST:
         return { loading: true };
      case EXAM_PUBLISH_SUCCESS:
         return {
            loading: false,
            success: true,
            exam: action.payload
         };
      case EXAM_PUBLISH_FAIL:
         return {
            loading: false,
            error: action.payload
         };
      case EXAM_PUBLISH_RESET:
         return {};
      case CLEAR_AUTH_ERRORS:
         return { ...state, error: null };
      default:
         return state;
   }
};

// Teacher: List exam attempts for a specific exam
export const examAttemptsByExamListReducer = (state = { attempts: [] }, action) => {
   switch (action.type) {
      case EXAM_ATTEMPTS_BY_EXAM_REQUEST:
         return { loading: true, attempts: [] };
      case EXAM_ATTEMPTS_BY_EXAM_SUCCESS:
         return { loading: false, attempts: action.payload };
      case EXAM_ATTEMPTS_BY_EXAM_FAIL:
         return { loading: false, error: action.payload };
      case EXAM_ATTEMPTS_BY_EXAM_RESET:
         return { attempts: [] };
      default:
         return state;
   }
};

export const examAttemptsAllListReducer = (state = { attempts: [] }, action) => {
   switch (action.type) {
      case EXAM_ATTEMPTS_ALL_LIST_REQUEST:
         return { loading: true, attempts: [] };
      case EXAM_ATTEMPTS_ALL_LIST_SUCCESS:
         return { loading: false, attempts: action.payload };
      case EXAM_ATTEMPTS_ALL_LIST_FAIL:
         return { loading: false, error: action.payload };
      case EXAM_ATTEMPTS_ALL_LIST_RESET:
         return { attempts: [] };
      default:
         return state;
   }
};
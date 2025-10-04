import {
   QUESTION_GENERATE_REQUEST,
   QUESTION_GENERATE_SUCCESS,
   QUESTION_GENERATE_FAIL,
   QUESTION_GENERATE_RESET,
   QUESTION_SET_LIST_REQUEST,
   QUESTION_SET_LIST_SUCCESS,
   QUESTION_SET_LIST_FAIL,
   QUESTION_SET_LIST_RESET,
   QUESTION_SET_DETAILS_REQUEST,
   QUESTION_SET_DETAILS_SUCCESS,
   QUESTION_SET_DETAILS_FAIL,
   QUESTION_SET_DETAILS_RESET,
   QUESTION_SET_DELETE_REQUEST,
   QUESTION_SET_DELETE_SUCCESS,
   QUESTION_SET_DELETE_FAIL,
   QUESTION_SET_DELETE_RESET,
   QUESTION_UPDATE_REQUEST,
   QUESTION_UPDATE_SUCCESS,
   QUESTION_UPDATE_FAIL,
   QUESTION_UPDATE_RESET,
   QUESTION_DELETE_REQUEST,
   QUESTION_DELETE_SUCCESS,
   QUESTION_DELETE_FAIL,
   QUESTION_DELETE_RESET,
   QUESTION_CREATE_REQUEST,
   QUESTION_CREATE_SUCCESS,
   QUESTION_CREATE_FAIL,
   QUESTION_CREATE_RESET,
} from '../constants/questionConstants';

export const questionGenerateReducer = (state = {}, action) => {
   switch (action.type) {
      case QUESTION_GENERATE_REQUEST:
         return { loading: true };
      case QUESTION_GENERATE_SUCCESS:
         return { loading: false, success: true, questionSet: action.payload };
      case QUESTION_GENERATE_FAIL:
         return { loading: false, error: action.payload };
      case QUESTION_GENERATE_RESET:
         return {};
      default:
         return state;
   }
};

export const questionSetListReducer = (state = { questionSets: [] }, action) => {
   switch (action.type) {
      case QUESTION_SET_LIST_REQUEST:
         return { loading: true, questionSets: [] };
      case QUESTION_SET_LIST_SUCCESS:
         return { loading: false, questionSets: action.payload };
      case QUESTION_SET_LIST_FAIL:
         return { loading: false, error: action.payload };
      case QUESTION_SET_LIST_RESET:
         return { questionSets: [] };
      default:
         return state;
   }
};

export const questionSetDetailsReducer = (state = { questionSet: { questions: [] } }, action) => {
   switch (action.type) {
      case QUESTION_SET_DETAILS_REQUEST:
         return { loading: true, ...state };
      case QUESTION_SET_DETAILS_SUCCESS:
         return { loading: false, questionSet: action.payload };
      case QUESTION_SET_DETAILS_FAIL:
         return { loading: false, error: action.payload };
      case QUESTION_SET_DETAILS_RESET:
         return { questionSet: { questions: [] } };
      default:
         return state;
   }
};

// Question Set Delete Reducer
export const questionSetDeleteReducer = (state = {}, action) => {
   switch (action.type) {
      case QUESTION_SET_DELETE_REQUEST:
         return {
            loading: true
         };

      case QUESTION_SET_DELETE_SUCCESS:
         return {
            loading: false,
            success: true
         };

      case QUESTION_SET_DELETE_FAIL:
         return {
            loading: false,
            error: action.payload
         };

      case QUESTION_SET_DELETE_RESET:
         return {};

      default:
         return state;
   }
};

export const questionUpdateReducer = (state = { question: {} }, action) => {
   switch (action.type) {
      case QUESTION_UPDATE_REQUEST:
         return { loading: true };
      case QUESTION_UPDATE_SUCCESS:
         return { loading: false, success: true, question: action.payload };
      case QUESTION_UPDATE_FAIL:
         return { loading: false, error: action.payload };
      case QUESTION_UPDATE_RESET:
         return { question: {} };
      default:
         return state;
   }
};

export const questionDeleteReducer = (state = {}, action) => {
   switch (action.type) {
      case QUESTION_DELETE_REQUEST:
         return { loading: true };
      case QUESTION_DELETE_SUCCESS:
         return { loading: false, success: true };
      case QUESTION_DELETE_FAIL:
         return { loading: false, error: action.payload };
      case QUESTION_DELETE_RESET:
         return {};
      default:
         return state;
   }
};

export const questionCreateReducer = (state = { question: {} }, action) => {
   switch (action.type) {
      case QUESTION_CREATE_REQUEST:
         return { loading: true };
      case QUESTION_CREATE_SUCCESS:
         return { loading: false, success: true, question: action.payload };
      case QUESTION_CREATE_FAIL:
         return { loading: false, error: action.payload };
      case QUESTION_CREATE_RESET:
         return { question: {} };
      default:
         return state;
   }
};
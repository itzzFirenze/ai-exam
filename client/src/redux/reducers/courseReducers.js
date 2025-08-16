import {
   COURSE_LIST_REQUEST,
   COURSE_LIST_SUCCESS,
   COURSE_LIST_FAIL,
   COURSE_LIST_RESET,
   COURSE_CREATE_REQUEST,
   COURSE_CREATE_SUCCESS,
   COURSE_CREATE_FAIL,
   COURSE_CREATE_RESET,
   COURSE_UPDATE_REQUEST,
   COURSE_UPDATE_SUCCESS,
   COURSE_UPDATE_FAIL,
   COURSE_UPDATE_RESET,
   COURSE_DELETE_REQUEST,
   COURSE_DELETE_SUCCESS,
   COURSE_DELETE_FAIL,
   COURSE_DELETE_RESET,
} from '../constants/courseConstants';

// Course list reducer
export const courseListReducer = (state = { courses: [] }, action) => {
   switch (action.type) {
      case COURSE_LIST_REQUEST:
         return { loading: true, courses: [] };
      case COURSE_LIST_SUCCESS:
         return { loading: false, courses: action.payload };
      case COURSE_LIST_FAIL:
         return { loading: false, error: action.payload };
      case COURSE_LIST_RESET:
         return { courses: [] };
      default:
         return state;
   }
};

// Course create reducer
export const courseCreateReducer = (state = {}, action) => {
   switch (action.type) {
      case COURSE_CREATE_REQUEST:
         return { loading: true };
      case COURSE_CREATE_SUCCESS:
         return { loading: false, success: true, course: action.payload };
      case COURSE_CREATE_FAIL:
         return { loading: false, error: action.payload };
      case COURSE_CREATE_RESET:
         return {};
      default:
         return state;
   }
};

// Course update reducer
export const courseUpdateReducer = (state = { course: {} }, action) => {
   switch (action.type) {
      case COURSE_UPDATE_REQUEST:
         return { loading: true };
      case COURSE_UPDATE_SUCCESS:
         return { loading: false, success: true, course: action.payload };
      case COURSE_UPDATE_FAIL:
         return { loading: false, error: action.payload };
      case COURSE_UPDATE_RESET:
         return { course: {} };
      default:
         return state;
   }
};

// Course delete reducer
export const courseDeleteReducer = (state = {}, action) => {
   switch (action.type) {
      case COURSE_DELETE_REQUEST:
         return { loading: true };
      case COURSE_DELETE_SUCCESS:
         return { loading: false, success: true };
      case COURSE_DELETE_FAIL:
         return { loading: false, error: action.payload };
      case COURSE_DELETE_RESET:
         return { course: {} };
      default:
         return state;
   }
};
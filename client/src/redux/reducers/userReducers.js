import {
   USER_LIST_REQUEST,
   USER_LIST_SUCCESS,
   USER_LIST_FAIL,
   USER_LIST_RESET,
   USER_DELETE_REQUEST,
   USER_DELETE_SUCCESS,
   USER_DELETE_FAIL,
   USER_DELETE_RESET,
   TEACHER_VERIFY_REQUEST,
   TEACHER_VERIFY_SUCCESS,
   TEACHER_VERIFY_FAIL,
   TEACHER_VERIFY_RESET,
   STUDENT_PROFILE_LIST_REQUEST,
   STUDENT_PROFILE_LIST_SUCCESS,
   STUDENT_PROFILE_LIST_FAIL,
} from '../constants/userConstants';

export const userListReducer = (state = { users: [] }, action) => {
   switch (action.type) {
      case USER_LIST_REQUEST:
         return { loading: true, users: [] };
      case USER_LIST_SUCCESS:
         return { loading: false, users: action.payload };
      case USER_LIST_FAIL:
         return { loading: false, error: action.payload };
      case USER_LIST_RESET:
         return { users: [] };
      default:
         return state;
   }
};

export const userDeleteReducer = (state = {}, action) => {
   switch (action.type) {
      case USER_DELETE_REQUEST:
         return { loading: true };
      case USER_DELETE_SUCCESS:
         return { loading: false, success: true };
      case USER_DELETE_FAIL:
         return { loading: false, error: action.payload };
      case USER_DELETE_RESET:
         return { users: [] };
      default:
         return state;
   }
};

export const teacherVerifyReducer = (state = {}, action) => {
   switch (action.type) {
      case TEACHER_VERIFY_REQUEST:
         return { loading: true };
      case TEACHER_VERIFY_SUCCESS:
         return { loading: false, success: true };
      case TEACHER_VERIFY_FAIL:
         return { loading: false, error: action.payload };
      case TEACHER_VERIFY_RESET:
         return { users: [] };
      default:
         return state;
   }
};

export const studentProfileListReducer = (state = { students: [] }, action) => {
   switch (action.type) {
      case STUDENT_PROFILE_LIST_REQUEST:
         return { loading: true, students: [] };
      case STUDENT_PROFILE_LIST_SUCCESS:
         return { loading: false, students: action.payload };
      case STUDENT_PROFILE_LIST_FAIL:
         return { loading: false, error: action.payload };
      default:
         return state;
   }
};
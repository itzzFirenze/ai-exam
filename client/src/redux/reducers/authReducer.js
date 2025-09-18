import {
   USER_LOGIN_REQUEST,
   USER_LOGIN_SUCCESS,
   USER_LOGIN_FAIL,
   USER_LOGOUT,
   USER_REGISTER_REQUEST,
   USER_REGISTER_SUCCESS,
   USER_REGISTER_FAIL,
   CLEAR_AUTH_ERRORS,
} from '../constants/authConstants';

export const userLoginReducer = (state = {}, action) => {
   switch (action.type) {
      case USER_LOGIN_REQUEST:
         return { loading: true };
      case USER_LOGIN_SUCCESS:
         return { loading: false, userInfo: action.payload };
      case USER_LOGIN_FAIL:
         return { loading: false, error: action.payload };
      case USER_LOGOUT:
         return {};
      case CLEAR_AUTH_ERRORS:
         return { ...state, error: null };
      default:
         return state;
   }
};

export const userRegisterReducer = (state = {}, action) => {
   switch (action.type) {
      case USER_REGISTER_REQUEST:
         return { loading: true };
      case USER_REGISTER_SUCCESS:
         return { loading: false, success: true, userInfo: action.payload };
      case USER_REGISTER_FAIL:
         return { loading: false, error: action.payload };
      case USER_LOGIN_SUCCESS:
         return { loading: false, success: true, userInfo: action.payload };
      case USER_LOGOUT:
         return {};
      case CLEAR_AUTH_ERRORS: // Add this case
         return { ...state, error: null };
      default:
         return state;
   }
};
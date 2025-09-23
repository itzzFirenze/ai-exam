import {
   USER_LOGIN_REQUEST,
   USER_LOGIN_SUCCESS,
   USER_LOGIN_FAIL,
   USER_LOGOUT,
   USER_REGISTER_REQUEST,
   USER_REGISTER_SUCCESS,
   USER_REGISTER_FAIL,
   CLEAR_AUTH_ERRORS,
   FORGOT_PASSWORD_REQUEST,
   FORGOT_PASSWORD_SUCCESS,
   FORGOT_PASSWORD_FAIL,
   RESET_PASSWORD_REQUEST,
   RESET_PASSWORD_SUCCESS,
   RESET_PASSWORD_FAIL,
   CLEAR_FORGOT_PASSWORD_ERRORS,
   RESET_FORGOT_PASSWORD_STATE,
   UPDATE_PROFILE_FAIL,
   UPDATE_PROFILE_REQUEST,
   UPDATE_PROFILE_SUCCESS,
   CLEAR_UPDATE_PROFILE_ERRORS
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

export const forgotPasswordReducer = (state = {}, action) => {
   switch (action.type) {
      case FORGOT_PASSWORD_REQUEST:
         return { loading: true };
      case FORGOT_PASSWORD_SUCCESS:
         return {
            loading: false,
            success: false,
            otpSent: true,
            message: action.payload.message
         };
      case FORGOT_PASSWORD_FAIL:
         return { loading: false, error: action.payload };
      case RESET_PASSWORD_REQUEST:
         return { ...state, loading: true };
      case RESET_PASSWORD_SUCCESS:
         return {
            loading: false,
            success: true,
            message: action.payload.message,
            otpSent: false
         };
      case RESET_PASSWORD_FAIL:
         return { ...state, loading: false, error: action.payload };
      case CLEAR_FORGOT_PASSWORD_ERRORS:
         return { ...state, error: null };
      case RESET_FORGOT_PASSWORD_STATE:
         return {};
      default:
         return state;
   }
};

// Update Profile Reducer
export const updateProfileReducer = (state = {}, action) => {
   switch (action.type) {
      case UPDATE_PROFILE_REQUEST:
         return { loading: true };
      case UPDATE_PROFILE_SUCCESS:
         return { 
            loading: false, 
            success: true, 
            message: action.payload.message,
            profile: action.payload.profile 
         };
      case UPDATE_PROFILE_FAIL:
         return { loading: false, error: action.payload };
      case CLEAR_UPDATE_PROFILE_ERRORS:
         return { ...state, error: null, success: false };
      default:
         return state;
   }
};
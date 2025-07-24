import { combineReducers } from 'redux';
import { userLoginReducer, userRegisterReducer } from './authReducer';

const rootReducer = combineReducers({
  userLogin: userLoginReducer,
  userRegister: userRegisterReducer,
  // Add other reducers here as you create them (e.g., examList, examDetails, etc.)
});

export default rootReducer;
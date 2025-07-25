import { combineReducers } from 'redux';
import { userLoginReducer, userRegisterReducer } from './authReducer';
import { userListReducer, userDeleteReducer, teacherVerifyReducer} from './userReducers';

const rootReducer = combineReducers({
  userLogin: userLoginReducer,
  userRegister: userRegisterReducer,
  userList: userListReducer,
  userDelete: userDeleteReducer,
  teacherVerify: teacherVerifyReducer,
});

export default rootReducer;
import { combineReducers } from 'redux';
import { userLoginReducer, userRegisterReducer } from './authReducer';
import { userListReducer, userDeleteReducer, teacherVerifyReducer } from './userReducers';
import { courseListReducer, courseCreateReducer, courseUpdateReducer, courseDeleteReducer } from './courseReducers';
import { subjectListReducer, subjectCreateReducer, subjectUpdateReducer, subjectDeleteReducer, subjectAssignTeacherReducer, subjectRemoveTeacherReducer } from './subjectReducers';


const rootReducer = combineReducers({
   userLogin: userLoginReducer,
   userRegister: userRegisterReducer,
   userList: userListReducer,
   userDelete: userDeleteReducer,
   teacherVerify: teacherVerifyReducer,
   courseList: courseListReducer,
   courseCreate: courseCreateReducer,
   courseUpdate: courseUpdateReducer,
   courseDelete: courseDeleteReducer,
   subjectList: subjectListReducer,
   subjectCreate: subjectCreateReducer,
   subjectUpdate: subjectUpdateReducer,
   subjectDelete: subjectDeleteReducer,
   subjectAssignTeacher: subjectAssignTeacherReducer,
   subjectRemoveTeacher: subjectRemoveTeacherReducer,
});

export default rootReducer;
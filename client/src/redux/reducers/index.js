import { combineReducers } from 'redux';
import { userLoginReducer, userRegisterReducer, forgotPasswordReducer, updateProfileReducer } from './authReducer';
import { userListReducer, userDeleteReducer, teacherVerifyReducer, studentProfileListReducer } from './userReducers';
import { courseListReducer, courseCreateReducer, courseUpdateReducer, courseDeleteReducer } from './courseReducers';
import { subjectListReducer, subjectCreateReducer, subjectUpdateReducer, subjectDeleteReducer, subjectAssignTeacherReducer, subjectRemoveTeacherReducer, studentSubjectsReducer, availableSubjectsReducer, studentSubjectUpdateReducer } from './subjectReducers';
import { questionGenerateReducer, questionSetListReducer, questionSetDetailsReducer, questionUpdateReducer, questionDeleteReducer, questionSetDeleteReducer, questionCreateReducer } from './questionReducers';
import { examListMyReducer, examAttemptCreateReducer, examAttemptDetailsReducer, examCreateReducer, examDetailsReducer, examUpdateReducer, examAttemptListMyReducer, examDeleteReducer, allocatedExamsListReducer, revaluationRequestCreateReducer, examPublishReducer, examAttemptsByExamListReducer, examAttemptsAllListReducer } from './examReducers';
import { revaluationListReducer, revaluationReviewReducer, revaluationApplyReducer, myRevaluationsReducer } from './revaluationReducers';


const rootReducer = combineReducers({
   userLogin: userLoginReducer,
   userRegister: userRegisterReducer,
   updateProfile: updateProfileReducer,
   forgotPassword: forgotPasswordReducer,
   userList: userListReducer,
   userDelete: userDeleteReducer,
   teacherVerify: teacherVerifyReducer,
   studentProfileList: studentProfileListReducer,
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
   questionGenerate: questionGenerateReducer,
   questionSetList: questionSetListReducer,
   questionSetDetails: questionSetDetailsReducer,
   questionSetDelete: questionSetDeleteReducer,
   questionUpdate: questionUpdateReducer,
   questionDelete: questionDeleteReducer,
   examListMy: examListMyReducer,
   examCreate: examCreateReducer,
   examDetails: examDetailsReducer,
   examUpdate: examUpdateReducer,
   examDelete: examDeleteReducer,
   examAttemptCreate: examAttemptCreateReducer,
   examAttemptListMy: examAttemptListMyReducer,
   examAttemptDetails: examAttemptDetailsReducer,
   revaluationList: revaluationListReducer,
   revaluationReview: revaluationReviewReducer,
   revaluationApply: revaluationApplyReducer,
   allocatedExamsList: allocatedExamsListReducer,
   studentSubjects: studentSubjectsReducer,
   availableSubjects: availableSubjectsReducer,
   studentSubjectUpdate: studentSubjectUpdateReducer,
   revaluationRequestCreate: revaluationRequestCreateReducer,
   examPublish: examPublishReducer,
   examAttemptsByExamList: examAttemptsByExamListReducer,
   examAttemptsAllList: examAttemptsAllListReducer,
   myRevaluations: myRevaluationsReducer,
   questionCreate: questionCreateReducer,
});

export default rootReducer;
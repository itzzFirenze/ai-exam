import {
   REVALUATION_LIST_REQUEST,
   REVALUATION_LIST_SUCCESS,
   REVALUATION_LIST_FAIL,
   REVALUATION_LIST_RESET,
   REVALUATION_REVIEW_REQUEST,
   REVALUATION_REVIEW_SUCCESS,
   REVALUATION_REVIEW_FAIL,
   REVALUATION_REVIEW_RESET,
   REVALUATION_APPLY_REQUEST,
   REVALUATION_APPLY_SUCCESS,
   REVALUATION_APPLY_FAIL,
   REVALUATION_APPLY_RESET,
   MY_REVALUATIONS_REQUEST,
   MY_REVALUATIONS_SUCCESS,
   MY_REVALUATIONS_FAIL,
   MY_REVALUATIONS_RESET,
} from '../constants/revaluationConstants';

export const revaluationListReducer = (state = { revaluations: [] }, action) => {
   switch (action.type) {
      case REVALUATION_LIST_REQUEST:
         return { loading: true, revaluations: [] };
      case REVALUATION_LIST_SUCCESS:
         return { loading: false, revaluations: action.payload };
      case REVALUATION_LIST_FAIL:
         return { loading: false, error: action.payload };
      case REVALUATION_LIST_RESET:
         return { revaluations: [] };
      default:
         return state;
   }
};

export const revaluationReviewReducer = (state = {}, action) => {
   switch (action.type) {
      case REVALUATION_REVIEW_REQUEST:
         return { loading: true };
      case REVALUATION_REVIEW_SUCCESS:
         return { loading: false, success: true, revaluation: action.payload };
      case REVALUATION_REVIEW_FAIL:
         return { loading: false, error: action.payload };
      case REVALUATION_REVIEW_RESET:
         return {};
      default:
         return state;
   }
};

// Student: Apply for revaluation reducer
export const revaluationApplyReducer = (state = {}, action) => {
   switch (action.type) {
      case REVALUATION_APPLY_REQUEST:
         return { loading: true };
      case REVALUATION_APPLY_SUCCESS:
         return { loading: false, success: true, revaluationRequest: action.payload };
      case REVALUATION_APPLY_FAIL:
         return { loading: false, error: action.payload };
      case REVALUATION_APPLY_RESET:
         return {};
      default:
         return state;
   }
};

export const myRevaluationsReducer = (state = { revaluations: [] }, action) => {
   switch (action.type) {
      case MY_REVALUATIONS_REQUEST:
         return { loading: true, revaluations: [] };
      case MY_REVALUATIONS_SUCCESS:
         return { loading: false, revaluations: action.payload };
      case MY_REVALUATIONS_FAIL:
         return { loading: false, error: action.payload };
      case MY_REVALUATIONS_RESET:
         return { revaluations: [] };
      default:
         return state;
   }
};
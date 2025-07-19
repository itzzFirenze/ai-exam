// client/src/redux/store.js
import { createStore, combineReducers, applyMiddleware } from 'redux';
import { thunk } from 'redux-thunk';
// CHANGE THIS LINE:
import { composeWithDevTools } from '@redux-devtools/extension'; // New import for Redux DevTools Extension

// Import your reducers here (they don't exist yet, but will soon)
// import { authReducer } from './reducers/authReducer';
// import { userReducer } from './reducers/userReducer';
// import { examReducer } from './reducers/examReducer';

const rootReducer = combineReducers({
    // auth: authReducer,
    // user: userReducer,
    // exam: examReducer,
});

const initialState = {};
const middleware = [thunk];

const store = createStore(
    rootReducer,
    initialState,
    composeWithDevTools(applyMiddleware(...middleware))
);

export default store;
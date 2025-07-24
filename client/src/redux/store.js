import { createStore, applyMiddleware } from 'redux';
import { thunk } from 'redux-thunk';
import { composeWithDevTools } from '@redux-devtools/extension'; // or 'redux-devtools-extension'
import rootReducer from './reducers/index'; // Import your root reducer

const initialState = {}; // Initial state of your Redux store (can load from localStorage here)

const middleware = [thunk];

const userInfoFromStorage = localStorage.getItem('userInfo')
  ? JSON.parse(localStorage.getItem('userInfo'))
  : null;

if (userInfoFromStorage) {
    initialState.userLogin = { userInfo: userInfoFromStorage };
}

const store = createStore(
  rootReducer,
  initialState,
  composeWithDevTools(applyMiddleware(...middleware))
);

export default store;
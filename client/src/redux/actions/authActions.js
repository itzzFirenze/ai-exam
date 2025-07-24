import axios from 'axios';
import {
  USER_LOGIN_REQUEST,
  USER_LOGIN_SUCCESS,
  USER_LOGIN_FAIL,
  USER_LOGOUT,
  USER_REGISTER_REQUEST,
  USER_REGISTER_SUCCESS,
  USER_REGISTER_FAIL,
} from '../constants/authConstants';

// Login User
export const login = (email, password) => async (dispatch) => {
  try {
    dispatch({ type: USER_LOGIN_REQUEST });

    const config = {
      headers: {
        'Content-Type': 'application/json',
      },
    };

    const { data } = await axios.post('/api/auth/login', { email, password }, config);

    dispatch({
      type: USER_LOGIN_SUCCESS,
      payload: data,
    });

    localStorage.setItem('userInfo', JSON.stringify(data));
  } catch (error) {
    dispatch({
      type: USER_LOGIN_FAIL,
      payload:
        error.response && error.response.data.message
          ? error.response.data.message
          : error.message,
    });
  }
};

// Logout User
export const logout = () => (dispatch) => {
  localStorage.removeItem('userInfo');
  dispatch({ type: USER_LOGOUT });
  // You might want to clear other states related to users or exams here
  // For example, dispatch({ type: EXAM_CLEAR_STATE });
  document.location.href = '/login'; // Redirect to login page
};

// Register User (Student or Teacher)
export const register = (userData, role) => async (dispatch) => {
  try {
    dispatch({ type: USER_REGISTER_REQUEST });

    const config = {
      headers: {
        'Content-Type': 'application/json',
      },
    };

    let url = '';
    if (role === 'student') {
      url = '/api/auth/register/student';
    } else if (role === 'teacher') {
      url = '/api/auth/register/teacher';
    } else {
      throw new Error('Invalid registration role.');
    }

    const { data } = await axios.post(url, userData, config);

    dispatch({
      type: USER_REGISTER_SUCCESS,
      payload: data,
    });

    // For students, auto-login after successful registration (optional)
    // For teachers, do NOT auto-login as they await verification
    if (role === 'student') {
      dispatch({
        type: USER_LOGIN_SUCCESS, // Treat as login success for students
        payload: data,
      });
      localStorage.setItem('userInfo', JSON.stringify(data));
    }

  } catch (error) {
    dispatch({
      type: USER_REGISTER_FAIL,
      payload:
        error.response && error.response.data.message
          ? error.response.data.message
          : error.message,
    });
  }
};
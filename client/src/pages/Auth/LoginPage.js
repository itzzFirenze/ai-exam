// client/src/pages/Auth/LoginPage.js
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { login } from '../../redux/actions/authActions';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const userLogin = useSelector((state) => state.userLogin);
  const { loading, error, userInfo } = userLogin;

  useEffect(() => {
    // Redirect if user is already logged in
    if (userInfo) {
      // Determine where to redirect based on user role
      if (userInfo.role === 'admin') {
        navigate('/admin/dashboard'); // Will create this later
      } else if (userInfo.role === 'teacher' && userInfo.isVerified) {
        navigate('/teacher/dashboard'); // Will create this later
      } else if (userInfo.role === 'student') {
        navigate('/student/dashboard'); // Will create this later
      } else if (userInfo.role === 'teacher' && !userInfo.isVerified) {
        // Special handling for unverified teachers
        // Maybe a pending verification page or just stay on login with message
        // For now, let's redirect them to a generic pending page or force logout/message
        console.log("Teacher account pending verification.");
        // Optionally dispatch logout if we don't want them 'logged in' until verified
        // dispatch(logout()); // If you want to force them out immediately
      }
    }
  }, [navigate, userInfo, dispatch]); // Added dispatch to dependency array

  const submitHandler = (e) => {
    e.preventDefault();
    dispatch(login(email, password));
  };

  return (
    <div>
      <h2>Login</h2>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      {loading && <p>Loading...</p>}
      <form onSubmit={submitHandler}>
        <div>
          <label htmlFor="email">Email:</label>
          <input
            type="email"
            id="email"
            name="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div>
          <label htmlFor="password">Password:</label>
          <input
            type="password"
            id="password"
            name="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        <button type="submit" disabled={loading}>
          Login
        </button>
      </form>
      <p>
        Don't have an account? <Link to="/register">Register here</Link>
      </p>
    </div>
  );
};

export default LoginPage;
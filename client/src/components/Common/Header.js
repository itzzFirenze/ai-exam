import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../../redux/actions/authActions'; // Import the logout action

const Header = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const userLogin = useSelector((state) => state.userLogin);
  const { userInfo } = userLogin;

  const logoutHandler = () => {
    dispatch(logout());
    navigate('/login'); // Redirect to login page after logout
  };

  return (
    <header style={{
      background: '#333',
      color: '#fff',
      padding: '10px 20px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center'
    }}>
      <Link to="/" style={{ color: '#fff', textDecoration: 'none', fontSize: '1.5rem' }}>
        ExamAI Platform
      </Link>
      <nav>
        {userInfo ? (
          // Logged in user menu
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <span style={{ marginRight: '15px' }}>
              Welcome, {userInfo.role === 'admin' ? 'Admin' : userInfo.profile.firstName || userInfo.email}!
            </span>
            {userInfo.role === 'admin' && <Link to="/admin/dashboard" style={{ color: '#fff', textDecoration: 'none', marginRight: '15px' }}>Admin Dashboard</Link>}
            {userInfo.role === 'teacher' && userInfo.isVerified && <Link to="/teacher/dashboard" style={{ color: '#fff', textDecoration: 'none', marginRight: '15px' }}>Teacher Dashboard</Link>}
            {userInfo.role === 'student' && <Link to="/student/dashboard" style={{ color: '#fff', textDecoration: 'none', marginRight: '15px' }}>Student Dashboard</Link>}

            <button onClick={logoutHandler} style={{
              background: '#555',
              color: '#fff',
              border: 'none',
              padding: '8px 12px',
              borderRadius: '5px',
              cursor: 'pointer'
            }}>
              Logout
            </button>
          </div>
        ) : (
          // Not logged in links
          <div>
            <Link to="/login" style={{ color: '#fff', textDecoration: 'none', marginRight: '15px' }}>Login</Link>
            <Link to="/register" style={{ color: '#fff', textDecoration: 'none' }}>Register</Link>
          </div>
        )}
      </nav>
    </header>
  );
};

export default Header;
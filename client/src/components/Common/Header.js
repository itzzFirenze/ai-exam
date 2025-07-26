import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../../redux/actions/authActions';

const Header = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const userLogin = useSelector((state) => state.userLogin);
  const { userInfo } = userLogin;

  const logoutHandler = () => {
    dispatch(logout());
    navigate('/login');
  };

  // Helper function to get display name
  const getDisplayName = () => {
    if (!userInfo) return '';
    
    if (userInfo.role === 'admin') {
      return 'Admin';
    }
    
    // Try different possible locations for the first name
    return userInfo.profile?.firstName || 
           userInfo.firstName || 
           userInfo.name?.split(' ')[0] || 
           userInfo.email?.split('@')[0] || 
           'User';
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
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <span style={{ marginRight: '15px' }}>
              Welcome, {getDisplayName()}!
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
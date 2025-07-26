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
    <header className="relative">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-r from-purple-900/20 via-blue-900/20 to-indigo-900/20"></div>
      
      {/* Glassmorphism container */}
      <div className="relative backdrop-blur-xl bg-white/10 border-b border-white/20 shadow-2xl">
        <div className="container mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            {/* Logo */}
            <Link 
              to="/" 
              className="group flex items-center space-x-3 text-white hover:text-cyan-300 transition-all duration-300"
            >
              <div className="relative">
                <div className="w-10 h-10 bg-gradient-to-r from-cyan-400 to-purple-500 rounded-xl flex items-center justify-center shadow-lg group-hover:shadow-cyan-500/50 transition-all duration-300">
                  <span className="text-lg font-bold text-white">E</span>
                </div>
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-gradient-to-r from-pink-400 to-red-400 rounded-full animate-pulse"></div>
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-white via-cyan-200 to-purple-200 bg-clip-text text-transparent">
                  ExamAI Platform
                </h1>
                <p className="text-xs text-cyan-300/80 -mt-1">Next-Gen Learning</p>
              </div>
            </Link>

            {/* Navigation */}
            <nav className="flex items-center space-x-6">
              {userInfo ? (
                <div className="flex items-center space-x-6">
                  {/* Welcome message */}
                  <div className="hidden md:flex items-center space-x-3">
                    <div className="w-8 h-8 bg-gradient-to-r from-green-400 to-blue-500 rounded-full flex items-center justify-center shadow-lg">
                      <span className="text-sm font-semibold text-white">
                        {getDisplayName().charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <p className="text-white font-medium">Welcome back!</p>
                      <p className="text-cyan-300/80 text-sm -mt-1">{getDisplayName()}</p>
                    </div>
                  </div>

                  {/* Dashboard links */}
                  <div className="flex items-center space-x-4">
                    {userInfo.role === 'admin' && (
                      <Link 
                        to="/admin/dashboard" 
                        className="group relative px-4 py-2 bg-gradient-to-r from-red-500/20 to-pink-500/20 backdrop-blur-sm border border-red-400/30 rounded-xl text-red-300 hover:text-white hover:border-red-400/60 transition-all duration-300 overflow-hidden"
                      >
                        <div className="absolute inset-0 bg-gradient-to-r from-red-500/0 to-pink-500/0 group-hover:from-red-500/20 group-hover:to-pink-500/20 transition-all duration-300"></div>
                        <span className="relative font-medium">Admin Dashboard</span>
                      </Link>
                    )}
                    
                    {userInfo.role === 'teacher' && userInfo.isVerified && (
                      <Link 
                        to="/teacher/dashboard" 
                        className="group relative px-4 py-2 bg-gradient-to-r from-blue-500/20 to-cyan-500/20 backdrop-blur-sm border border-blue-400/30 rounded-xl text-blue-300 hover:text-white hover:border-blue-400/60 transition-all duration-300 overflow-hidden"
                      >
                        <div className="absolute inset-0 bg-gradient-to-r from-blue-500/0 to-cyan-500/0 group-hover:from-blue-500/20 group-hover:to-cyan-500/20 transition-all duration-300"></div>
                        <span className="relative font-medium">Teacher Dashboard</span>
                      </Link>
                    )}
                    
                    {userInfo.role === 'student' && (
                      <Link 
                        to="/student/dashboard" 
                        className="group relative px-4 py-2 bg-gradient-to-r from-green-500/20 to-emerald-500/20 backdrop-blur-sm border border-green-400/30 rounded-xl text-green-300 hover:text-white hover:border-green-400/60 transition-all duration-300 overflow-hidden"
                      >
                        <div className="absolute inset-0 bg-gradient-to-r from-green-500/0 to-emerald-500/0 group-hover:from-green-500/20 group-hover:to-emerald-500/20 transition-all duration-300"></div>
                        <span className="relative font-medium">Student Dashboard</span>
                      </Link>
                    )}
                  </div>

                  {/* Logout button */}
                  <button 
                    onClick={logoutHandler}
                    className="group relative px-6 py-2 bg-gradient-to-r from-gray-700/50 to-gray-800/50 backdrop-blur-sm border border-gray-600/30 rounded-xl text-gray-300 hover:text-white hover:border-red-400/60 hover:from-red-500/20 hover:to-red-600/20 transition-all duration-300 overflow-hidden"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent to-transparent group-hover:from-red-500/10 group-hover:to-red-600/10 transition-all duration-300"></div>
                    <span className="relative font-medium">Logout</span>
                  </button>
                </div>
              ) : (
                <div className="flex items-center space-x-4">
                  <Link 
                    to="/login" 
                    className="group relative px-6 py-3 bg-gradient-to-r from-blue-600/20 to-purple-600/20 backdrop-blur-sm border border-blue-400/30 rounded-xl text-blue-300 hover:text-white hover:border-blue-400/60 transition-all duration-300 overflow-hidden"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-600/0 to-purple-600/0 group-hover:from-blue-600/20 group-hover:to-purple-600/20 transition-all duration-300"></div>
                    <span className="relative font-medium">Login</span>
                  </Link>
                  
                  <Link 
                    to="/register" 
                    className="group relative px-6 py-3 bg-gradient-to-r from-cyan-500 to-purple-500 rounded-xl text-white font-medium hover:from-cyan-400 hover:to-purple-400 transition-all duration-300 shadow-lg hover:shadow-cyan-500/50 transform hover:scale-105"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-white/0 to-white/0 group-hover:from-white/10 group-hover:to-white/10 rounded-xl transition-all duration-300"></div>
                    <span className="relative">Register</span>
                  </Link>
                </div>
              )}
            </nav>
          </div>
        </div>
      </div>
      
      {/* Animated border */}
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-400/50 to-transparent"></div>
    </header>
  );
};

export default Header;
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

   const getDisplayName = () => {
      if (!userInfo)
         return '';
      if (userInfo.role === 'admin') {
         return 'Admin';
      }

      return userInfo.profile?.firstName ||
         userInfo.firstName ||
         userInfo.name?.split(' ')[0] ||
         userInfo.email?.split('@')[0] ||
         'User';
   };

   return (
      <div className="fixed top-6 left-6 right-6 z-50">
         <div className="mx-auto max-w-7xl">
            <div className="backdrop-blur-2xl bg-white/10 border border-white/20 rounded-full px-8 py-5 shadow-2xl">
               <div className="flex items-center justify-between">
                  <Link to="/" className="flex items-center space-x-4">
                     <div className="w-12 h-12 rounded-2xl flex items-center justify-center" style={{ backgroundColor: '#7f4ad3' }}>
                        <img
                           src="/icons/logo.png"
                           alt="ExamAI Platform"
                           className="w-full h-full object-cover rounded-2xl"
                        />
                     </div>
                     <div>
                        <h1 className="text-xl font-bold text-white">ExamAI Platform</h1>
                     </div>
                  </Link>

                  {/* Navigation */}
                  <div className="flex items-center space-x-6">
                     {userInfo ? (
                        <>
                           {/* User Info */}
                           <div className="hidden md:flex items-center space-x-3">
                              <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: 'rgba(127, 74, 211, 0.2)' }}>
                                 <span className="text-sm font-semibold text-white">
                                    {getDisplayName().charAt(0).toUpperCase()}
                                 </span>
                              </div>
                              <span className="text-white font-medium">
                                 {getDisplayName()}
                              </span>
                           </div>

                           {/* Dashboard Links */}
                           {userInfo.role === 'admin' && (
                              <Link
                                 to="/admin/dashboard"
                                 className="px-6 py-3 backdrop-blur-xl rounded-2xl text-white font-medium hover:bg-white/20 transition-all border border-white/20"
                                 style={{ backgroundColor: 'rgba(127, 74, 211, 0.3)' }}
                              >
                                 Admin Dashboard
                              </Link>
                           )}

                           {userInfo.role === 'teacher' && userInfo.isVerified && (
                              <Link
                                 to="/teacher/dashboard"
                                 className="px-6 py-3 backdrop-blur-xl rounded-2xl text-white font-medium hover:bg-white/20 transition-all border border-white/20"
                                 style={{ backgroundColor: 'rgba(127, 74, 211, 0.3)' }}
                              >
                                 Teacher Dashboard
                              </Link>
                           )}

                           {userInfo.role === 'student' && (
                              <Link
                                 to="/student/dashboard"
                                 className="px-6 py-3 backdrop-blur-xl rounded-2xl text-white font-medium hover:bg-white/20 transition-all border border-white/20"
                                 style={{ backgroundColor: 'rgba(127, 74, 211, 0.3)' }}
                              >
                                 Student Dashboard
                              </Link>
                           )}

                           {/* Logout Button */}
                           <button
                              onClick={logoutHandler}
                              className="px-6 py-3 backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl text-white font-medium hover:bg-white/20 transition-all"
                           >
                              Logout
                           </button>
                        </>
                     ) : (
                        <div className="flex items-center space-x-4">
                           {/* Login Button */}
                           <Link
                              to="/login"
                              className="group relative px-8 py-3.5 backdrop-blur-xl bg-white/15 border border-white/30 rounded-2xl text-white font-semibold hover:bg-white/25 hover:border-white/40 transition-all duration-300 ease-out hover:scale-105 hover:shadow-lg"
                              style={{
                                 boxShadow: '0 8px 32px rgba(255, 255, 255, 0.1)',
                                 background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.15), rgba(255, 255, 255, 0.05))'
                              }}
                           >
                              <span className="relative z-10">Login</span>
                              <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-white/10 via-transparent to-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                           </Link>

                           {/* Register Button */}
                           <Link
                              to="/register"
                              className="group relative px-8 py-3.5 backdrop-blur-xl rounded-2xl text-white font-semibold hover:scale-105 transition-all duration-300 ease-out border border-purple-400/30 hover:border-purple-300/50"
                              style={{
                                 background: 'linear-gradient(135deg, rgba(127, 74, 211, 0.6), rgba(147, 51, 234, 0.4))',
                                 boxShadow: '0 8px 32px rgba(127, 74, 211, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.2)'
                              }}
                           >
                              <span className="relative z-10 drop-shadow-sm">Register</span>
                              <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-purple-400/20 via-transparent to-purple-400/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                              <div className="absolute inset-0 rounded-2xl bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                           </Link>
                        </div>
                     )}
                  </div>
               </div>
            </div>
         </div>
      </div>
   );
};

export default Header;
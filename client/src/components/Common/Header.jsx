import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../../redux/actions/authActions';

const Header = () => {
   const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
   const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
   const [isLoggingOut, setIsLoggingOut] = useState(false);
   const [dropdownPosition, setDropdownPosition] = useState({ top: 0, right: 0 });
   const dispatch = useDispatch();
   const navigate = useNavigate();
   const location = useLocation();
   const dropdownRef = useRef(null);
   const dropdownButtonRef = useRef(null);

   const userLogin = useSelector((state) => state.userLogin);
   const { userInfo } = userLogin;

   // Close dropdown when clicking outside
   useEffect(() => {
      const handleClickOutside = (event) => {
         if (dropdownRef.current && !dropdownRef.current.contains(event.target) &&
            dropdownButtonRef.current && !dropdownButtonRef.current.contains(event.target)) {
            setIsProfileDropdownOpen(false);
         }
      };

      document.addEventListener('mousedown', handleClickOutside);
      return () => {
         document.removeEventListener('mousedown', handleClickOutside);
      };
   }, []);

   // Define routes where header should be hidden
   const hideHeaderRoutes = ['/forgot-password', '/reset-password'];

   // Don't render header on certain pages
   if (hideHeaderRoutes.includes(location.pathname)) {
      return null;
   }

   const logoutHandler = () => {
      setIsLoggingOut(true);
      setIsProfileDropdownOpen(false);

      setTimeout(() => {
         dispatch(logout());
         navigate('/login');
         setIsMobileMenuOpen(false);
         setIsLoggingOut(false);
      }, 1400);
   };

   const handleEditProfile = () => {
      setIsProfileDropdownOpen(false);
      // Navigate to edit profile page based on user role
      if (userInfo.role === 'admin') {
         navigate('/admin/dashboard/edit-profile');
      } else if (userInfo.role === 'teacher') {
         navigate('/teacher/dashboard/edit-profile');
      } else if (userInfo.role === 'student') {
         navigate('/student/dashboard/edit-profile');
      }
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

   const toggleMobileMenu = () => {
      setIsMobileMenuOpen(!isMobileMenuOpen);
   };

   const toggleProfileDropdown = () => {
      if (!isProfileDropdownOpen && dropdownButtonRef.current) {
         // Calculate position before opening dropdown
         const rect = dropdownButtonRef.current.getBoundingClientRect();
         setDropdownPosition({
            top: rect.bottom + 8,
            right: window.innerWidth - rect.right - 8 // Added 16px offset to move it right
         });
      }
      setIsProfileDropdownOpen(!isProfileDropdownOpen);
   };

   return (
      <>
         {/* Logout Loader Overlay */}
         {isLoggingOut && (
            <div className="fixed inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm z-[9999]">
               <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-8 flex flex-col items-center space-y-4">
                  <div className="loader"></div>
                  <p className="text-white font-medium">Logging out...</p>
               </div>
               <style jsx>{`
                  .loader {
                     width: 90px;
                     height: 24px;
                     padding: 2px 0;
                     box-sizing: border-box;
                     display: flex;
                     animation: l5-0 1.5s infinite steps(6);
                     background:
                        linear-gradient(#000 0 0) 0 0/0% 100% no-repeat,
                        radial-gradient(circle 3px,#eeee89 90%,#0000) 0 0/20% 100%
                        #000;
                     overflow: hidden;
                  }
                  .loader::before {
                     content: "";
                     width: 20px;
                     transform: translate(-100%);
                     border-radius: 50%;
                     background: #ffff2d;
                     animation: 
                        l5-1 .125s .075s infinite steps(5) alternate,
                        l5-2  1.5s        infinite linear;
                  }
                  @keyframes l5-1{ 
                      0% {clip-path: polygon(50% 50%,100%   0,100% 0,0 0,0 100%,100% 100%,100% 100%)}
                    100% {clip-path: polygon(50% 50%,100% 65%,100% 0,0 0,0 100%,100% 100%,100%  35%)}
                  }
                  @keyframes l5-2{ 
                    100% {transform: translate(90px)}
                  }
                  @keyframes l5-0{ 
                    100% {background-size:120% 100%,20% 100%}
                  }
               `}</style>
            </div>
         )}

         {/* Fixed positioned dropdown - rendered outside header to avoid backdrop-filter conflicts */}
         {isProfileDropdownOpen && userInfo && (
            <div
               ref={dropdownRef}
               className="fixed z-[70] w-48"
               style={{
                  top: `${dropdownPosition.top}px`,
                  right: `${dropdownPosition.right}px`
               }}
            >
               <div className="backdrop-blur-xl bg-white/20 border border-white/30 rounded-2xl p-2 shadow-2xl">
                  <button
                     onClick={handleEditProfile}
                     className="w-full p-3 text-left text-white rounded-xl cursor-pointer hover:bg-white/20 transition-all duration-200 flex items-center space-x-3"
                  >
                     <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                     </svg>
                     <span>Edit Profile</span>
                  </button>
                  <hr className="border-white/20 my-1" />
                  <button
                     onClick={logoutHandler}
                     disabled={isLoggingOut}
                     className="w-full p-3 text-left text-white rounded-xl cursor-pointer hover:bg-white/20 transition-all duration-200 flex items-center space-x-3 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                     <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                     </svg>
                     <span>{isLoggingOut ? 'Logging out...' : 'Logout'}</span>
                  </button>
               </div>
            </div>
         )}

         <div className="fixed top-6 left-6 right-6 z-50">
            <div className="mx-auto max-w-7xl">
               <div className="backdrop-blur-2xl bg-white/10 border border-white/20 rounded-full px-4 md:px-8 py-4 md:py-5 shadow-2xl">
                  <div className="flex items-center justify-between">
                     <Link to="/" className="flex items-center space-x-2 md:space-x-4">
                        <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl md:rounded-2xl flex items-center justify-center" style={{ backgroundColor: '#7f4ad3' }}>
                           <img
                              src="/icons/logo.png"
                              alt="ExamAI Platform"
                              className="w-full h-full object-cover rounded-xl md:rounded-2xl"
                           />
                        </div>
                        <div>
                           <h1 className="text-base md:text-xl font-bold text-white">ExamAI Platform</h1>
                        </div>
                     </Link>

                     {/* Desktop Navigation */}
                     <div className="hidden md:flex items-center space-x-6">
                        {userInfo ? (
                           <>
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

                              {/* Profile Dropdown Button */}
                              <div className="relative">
                                 <button
                                    ref={dropdownButtonRef}
                                    onClick={toggleProfileDropdown}
                                    className="flex items-center space-x-3 px-4 py-3 backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl text-white font-medium hover:bg-white/20 transition-all cursor-pointer"
                                 >
                                    <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ backgroundColor: 'rgba(127, 74, 211, 0.4)' }}>
                                       <span className="text-sm font-semibold text-white">
                                          {getDisplayName().charAt(0).toUpperCase()}
                                       </span>
                                    </div>
                                    <span className="font-medium">
                                       {getDisplayName()}
                                    </span>
                                    <svg
                                       className={`w-4 h-4 transition-transform ${isProfileDropdownOpen ? 'rotate-180' : ''}`}
                                       fill="none"
                                       stroke="currentColor"
                                       viewBox="0 0 24 24"
                                    >
                                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                    </svg>
                                 </button>
                              </div>
                           </>
                        ) : (
                           <div className="flex items-center space-x-4">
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

                     {/* Mobile Menu Button */}
                     <div className="md:hidden">
                        <button
                           onClick={toggleMobileMenu}
                           className="w-10 h-10 flex items-center justify-center text-white hover:bg-white/20 rounded-lg transition-all"
                        >
                           <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              {isMobileMenuOpen ? (
                                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                              ) : (
                                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                              )}
                           </svg>
                        </button>
                     </div>
                  </div>
               </div>

               {/* Mobile Menu */}
               {isMobileMenuOpen && (
                  <div className="md:hidden mt-4 backdrop-blur-2xl bg-white/10 border border-white/20 rounded-3xl px-4 py-6 shadow-2xl">
                     {userInfo ? (
                        <div className="space-y-4">
                           {/* User Info */}
                           <div className="flex items-center space-x-3 pb-4 border-b border-white/20">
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
                                 onClick={() => setIsMobileMenuOpen(false)}
                                 className="block w-full px-4 py-3 backdrop-blur-xl rounded-2xl text-white font-medium hover:bg-white/20 transition-all border border-white/20 text-center"
                                 style={{ backgroundColor: 'rgba(127, 74, 211, 0.3)' }}
                              >
                                 Admin Dashboard
                              </Link>
                           )}

                           {userInfo.role === 'teacher' && userInfo.isVerified && (
                              <Link
                                 to="/teacher/dashboard"
                                 onClick={() => setIsMobileMenuOpen(false)}
                                 className="block w-full px-4 py-3 backdrop-blur-xl rounded-2xl text-white font-medium hover:bg-white/20 transition-all border border-white/20 text-center"
                                 style={{ backgroundColor: 'rgba(127, 74, 211, 0.3)' }}
                              >
                                 Teacher Dashboard
                              </Link>
                           )}

                           {userInfo.role === 'student' && (
                              <Link
                                 to="/student/dashboard"
                                 onClick={() => setIsMobileMenuOpen(false)}
                                 className="block w-full px-4 py-3 backdrop-blur-xl rounded-2xl text-white font-medium hover:bg-white/20 transition-all border border-white/20 text-center"
                                 style={{ backgroundColor: 'rgba(127, 74, 211, 0.3)' }}
                              >
                                 Student Dashboard
                              </Link>
                           )}

                           {/* Mobile Profile Actions */}
                           <button
                              onClick={() => {
                                 handleEditProfile();
                                 setIsMobileMenuOpen(false);
                              }}
                              className="block w-full px-4 py-3 backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl text-white font-medium hover:bg-white/20 transition-all text-center"
                           >
                              Edit Profile
                           </button>

                           <button
                              onClick={logoutHandler}
                              disabled={isLoggingOut}
                              className="block w-full px-4 py-3 backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl text-white font-medium hover:bg-white/20 transition-all text-center disabled:opacity-50 disabled:cursor-not-allowed"
                           >
                              {isLoggingOut ? 'Logging out...' : 'Logout'}
                           </button>
                        </div>
                     ) : (
                        <div className="space-y-4">
                           <Link
                              to="/login"
                              onClick={() => setIsMobileMenuOpen(false)}
                              className="block w-full px-6 py-3.5 backdrop-blur-xl bg-white/15 border border-white/30 rounded-2xl text-white font-semibold hover:bg-white/25 hover:border-white/40 transition-all text-center"
                              style={{
                                 boxShadow: '0 8px 32px rgba(255, 255, 255, 0.1)',
                                 background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.15), rgba(255, 255, 255, 0.05))'
                              }}
                           >
                              Login
                           </Link>

                           <Link
                              to="/register"
                              onClick={() => setIsMobileMenuOpen(false)}
                              className="block w-full px-6 py-3.5 backdrop-blur-xl rounded-2xl text-white font-semibold transition-all border border-purple-400/30 text-center"
                              style={{
                                 background: 'linear-gradient(135deg, rgba(127, 74, 211, 0.6), rgba(147, 51, 234, 0.4))',
                                 boxShadow: '0 8px 32px rgba(127, 74, 211, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.2)'
                              }}
                           >
                              Register
                           </Link>
                        </div>
                     )}
                  </div>
               )}
            </div>
         </div>
      </>
   );
};

export default Header;
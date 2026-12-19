import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { BackgroundLines } from '../components/ui/background-lines.jsx';
import { LogIn, UserRoundPlus } from 'lucide-react';
import { logout } from '../redux/actions/authActions.js'

const HomePage = () => {
   const dispatch = useDispatch();
   const userLogin = useSelector((state) => state.userLogin);
   const { userInfo } = userLogin;

   useEffect(() => {
      const validateToken = () => {
         if (!userInfo) return;

         try {
            const token = userInfo.token || localStorage.getItem('token');

            if (!token) {
               dispatch(logout());
               return;
            }

            const tokenParts = token.split('.');
            if (tokenParts.length !== 3) {
               throw new Error('Invalid token format');
            }

            const base64 = tokenParts[1].replace(/-/g, '+').replace(/_/g, '/');
            const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
            const payload = JSON.parse(atob(padded));
            const expirationTime = payload.exp * 1000;
            const currentTime = Date.now();

            if (currentTime >= expirationTime) {
               console.log('Token expired on homepage, logging out...');
               dispatch(logout());
            }
         } catch (error) {
            console.error('Error validating token on homepage:', error);
            dispatch(logout());
         }
      };

      validateToken();
   }, [userInfo, dispatch]);

   return (
      <BackgroundLines className="min-h-fit bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 relative overflow-hidden select-none">
         <div className="relative z-10 container mx-auto px-6 pt-36 pb-20">
            {/* Hero Section */}
            <div className="text-center mb-16">
               <h1 className="text-6xl md:text-8xl font-bold mb-6 bg-gradient-to-r from-white via-cyan-200 to-purple-200 bg-clip-text text-transparent">
                  Welcome to the
                  <br />
                  <span className="bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                     Online Exam Platform
                  </span>
               </h1>
            </div>

            {/* Main Content Card */}
            <div className="max-w-4xl mx-auto">
               <div className="relative group">
                  <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-3xl p-8 md:p-12 shadow-2xl hover:shadow-cyan-500/10 transition-all duration-500">
                     <div className="absolute inset-0 rounded-3xl bg-gradient-to-r from-cyan-400/20 via-purple-400/20 to-pink-400/20 opacity-0 group-hover:opacity-50 transition-opacity duration-500 -z-10 blur-xl"></div>

                     {userInfo ? (
                        <div className="space-y-8">
                           {/* User Status */}
                           <div className="text-center">
                              <div className="inline-flex items-center space-x-4 px-6 py-3 bg-gradient-to-r from-green-500/20 to-emerald-500/20 backdrop-blur-sm border border-green-400/30 rounded-2xl">
                                 <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
                                 <span className="text-green-300 font-medium">Authentication Status: Active</span>
                              </div>
                              <p className="text-2xl text-white font-semibold mt-4">
                                 Logged in as: <span className="text-cyan-300">{userInfo.email}</span>
                              </p>
                           </div>

                           {/* Dashboard Navigation */}
                           <div className="grid gap-6 md:grid-cols-1">
                              {userInfo.role === 'admin' && (
                                 <Link
                                    to="/admin/dashboard"
                                    className="group relative block p-6 bg-gradient-to-r from-red-500/20 to-pink-500/20 backdrop-blur-sm border border-red-400/30 rounded-2xl hover:border-red-400/60 transition-all duration-300 overflow-hidden"
                                 >
                                    <div className="absolute inset-0 bg-gradient-to-r from-red-500/0 to-pink-500/0 group-hover:from-red-500/10 group-hover:to-pink-500/10 transition-all duration-300"></div>
                                    <div className="relative flex items-center space-x-4">
                                       <div className="w-12 h-12 bg-gradient-to-r from-red-400 to-pink-400 rounded-xl flex items-center justify-center shadow-lg">
                                          <span className="text-white font-bold text-lg">A</span>
                                       </div>
                                       <div>
                                          <h3 className="text-red-300 font-bold text-xl group-hover:text-white transition-colors">
                                             Admin Dashboard
                                          </h3>
                                          <p className="text-red-200/70 text-sm">Manage users, courses, and system settings</p>
                                       </div>
                                       <div className="ml-auto text-red-300 group-hover:text-white transition-colors">
                                          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                          </svg>
                                       </div>
                                    </div>
                                 </Link>
                              )}

                              {userInfo.role === 'teacher' && userInfo.isVerified && (
                                 <Link
                                    to="/teacher/dashboard"
                                    className="group relative block p-6 bg-gradient-to-r from-blue-500/20 to-cyan-500/20 backdrop-blur-sm border border-blue-400/30 rounded-2xl hover:border-blue-400/60 transition-all duration-300 overflow-hidden"
                                 >
                                    <div className="absolute inset-0 bg-gradient-to-r from-blue-500/0 to-cyan-500/0 group-hover:from-blue-500/10 group-hover:to-cyan-500/10 transition-all duration-300"></div>
                                    <div className="relative flex items-center space-x-4">
                                       <div className="w-12 h-12 bg-gradient-to-r from-blue-400 to-cyan-400 rounded-xl flex items-center justify-center shadow-lg">
                                          <span className="text-white font-bold text-lg">T</span>
                                       </div>
                                       <div>
                                          <h3 className="text-blue-300 font-bold text-xl group-hover:text-white transition-colors">
                                             Teacher Dashboard
                                          </h3>
                                          <p className="text-blue-200/70 text-sm">Create and manage exams, view student performance</p>
                                       </div>
                                       <div className="ml-auto text-blue-300 group-hover:text-white transition-colors">
                                          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                          </svg>
                                       </div>
                                    </div>
                                 </Link>
                              )}

                              {userInfo.role === 'student' && (
                                 <Link
                                    to="/student/dashboard"
                                    className="group relative block p-6 bg-gradient-to-r from-green-500/20 to-emerald-500/20 backdrop-blur-sm border border-green-400/30 rounded-2xl hover:border-green-400/60 transition-all duration-300 overflow-hidden"
                                 >
                                    <div className="absolute inset-0 bg-gradient-to-r from-green-500/0 to-emerald-500/0 group-hover:from-green-500/10 group-hover:to-emerald-500/10 transition-all duration-300"></div>
                                    <div className="relative flex items-center space-x-4">
                                       <div className="w-12 h-12 bg-gradient-to-r from-green-400 to-emerald-400 rounded-xl flex items-center justify-center shadow-lg">
                                          <span className="text-white font-bold text-lg">S</span>
                                       </div>
                                       <div>
                                          <h3 className="text-green-300 font-bold text-xl group-hover:text-white transition-colors">
                                             Student Dashboard
                                          </h3>
                                          <p className="text-green-200/70 text-sm">Take exams, view results, and track progress</p>
                                       </div>
                                       <div className="ml-auto text-green-300 group-hover:text-white transition-colors">
                                          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                          </svg>
                                       </div>
                                    </div>
                                 </Link>
                              )}

                              {userInfo.role === 'teacher' && !userInfo.isVerified && (
                                 <div className="p-6 bg-gradient-to-r from-yellow-500/20 to-orange-500/20 backdrop-blur-sm border border-yellow-400/30 rounded-2xl">
                                    <div className="flex items-center space-x-4">
                                       <div className="w-12 h-12 bg-gradient-to-r from-yellow-400 to-orange-400 rounded-xl flex items-center justify-center shadow-lg">
                                          <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                                          </svg>
                                       </div>
                                       <div>
                                          <h3 className="text-yellow-300 font-bold text-xl">Account Pending Verification</h3>
                                          <p className="text-yellow-200/70 text-sm">Your teacher account is awaiting admin approval. Please check back later.</p>
                                       </div>
                                    </div>
                                 </div>
                              )}
                           </div>
                        </div>
                     ) : (
                        <div className="text-center space-y-8">
                           <div>
                              <h2 className="text-3xl font-bold text-white mb-4">Get Started Today</h2>
                              <p className="text-gray-300 text-lg max-w-2xl mx-auto">
                                 Join thousands of educators and students already using our platform to create,
                                 take, and analyze exams with cutting-edge technology.
                              </p>
                           </div>

                           <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                              <Link
                                 to="/login"
                                 className="relative px-8 py-4 bg-gradient-to-r from-blue-600/30 to-purple-600/30 backdrop-blur-sm border border-blue-400/30 rounded-2xl text-blue-300 hover:text-white hover:border-purple-500/60 transition-all duration-300 shadow-lg hover:shadow-purple-500/50 transform hover:scale-105 min-w-[200px] group/login"
                              >
                                 <div className="absolute inset-0 bg-gradient-to-r from-blue-600/0 to-purple-600/0 group-hover:from-blue-600/20 group-hover:to-purple-600/20 transition-all duration-300"></div>
                                 <div className="relative flex items-center justify-center space-x-2">
                                    <span className="font-semibold text-lg">Login</span>
                                    <LogIn className="w-5 h-5 group-hover/login:translate-x-1 transition-transform" />
                                 </div>
                              </Link>

                              <Link
                                 to="/register"
                                 className="group/register relative px-8 py-4 bg-gradient-to-r from-cyan-500 to-purple-500 rounded-2xl text-white font-semibold hover:from-cyan-400 hover:to-purple-400 transition-all duration-300 shadow-lg hover:shadow-cyan-500/50 transform hover:scale-105 min-w-[200px]"
                              >
                                 <div className="absolute inset-0 bg-gradient-to-r from-white/0 to-white/0 group-hover:from-white/10 group-hover/register:to-white/10 rounded-2xl transition-all duration-300"></div>
                                 <div className="relative flex items-center justify-center space-x-2">
                                    <span className="text-lg">Register Now</span>
                                    <UserRoundPlus className="w-5 h-5 group-hover/register:translate-x-1 transition-transform" />
                                 </div>
                              </Link>
                           </div>
                        </div>
                     )}
                  </div>
               </div>
            </div>
         </div>
      </BackgroundLines>
   );
};

export default HomePage;
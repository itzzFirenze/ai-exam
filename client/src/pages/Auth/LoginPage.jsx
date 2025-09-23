import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { login, clearAuthErrors } from '../../redux/actions/authActions';
import { AtSign, Lock, Eye, EyeOff, LogIn, ArrowLeft, LoaderCircle } from 'lucide-react';

const LoginPage = () => {
   const [email, setEmail] = useState('');
   const [password, setPassword] = useState('');
   const [showPassword, setShowPassword] = useState(false);
   const dispatch = useDispatch();
   const navigate = useNavigate();
   const location = useLocation();
   const userLogin = useSelector((state) => state.userLogin);
   const { loading, error, userInfo } = userLogin;

   useEffect(() => {
      // Clear any existing auth errors when component mounts
      dispatch(clearAuthErrors());

      const isFromRegister = location.state?.fromRegister;
      const isFromLogout = location.state?.fromLogout;

      if (userInfo && !isFromRegister && !isFromLogout) {
         const timeoutId = setTimeout(() => {
            if (userInfo.role === 'admin') {
               navigate('/admin/dashboard');
            } else if (userInfo.role === 'teacher' && userInfo.isVerified) {
               navigate('/teacher/dashboard');
            } else if (userInfo.role === 'student') {
               navigate('/student/dashboard');
            } else if (userInfo.role === 'teacher' && !userInfo.isVerified) {
               navigate('/');
            }
         }, 100);

         return () => clearTimeout(timeoutId);
      }
   }, [navigate, userInfo, location.state, dispatch]);

   const submitHandler = (e) => {
      e.preventDefault();
      dispatch(login(email, password));
   };

   return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 relative overflow-hidden">
         <div className="absolute inset-0">
            <div className="absolute top-0 -left-4 w-72 h-72 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob"></div>
            <div className="absolute top-0 -right-4 w-72 h-72 bg-yellow-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000"></div>
            <div className="absolute -bottom-8 left-20 w-72 h-72 bg-pink-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-4000"></div>
            <div className="absolute bottom-0 right-20 w-72 h-72 bg-cyan-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-6000"></div>
         </div>

         <div className="absolute inset-0 bg-grid-white/[0.02] bg-[size:60px_60px]"></div>

         {/* Main content */}
         <div className="relative z-10 container mx-auto px-6 py-12 flex items-center justify-center min-h-screen">
            <div className="w-full max-w-md">
               {/* Header */}
               <div className="text-center mb-8">
                  <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-white via-cyan-200 to-purple-200 bg-clip-text text-transparent">
                     Welcome Back
                  </h1>
                  <p className="text-gray-300 text-lg">
                     Sign in to your account
                  </p>
               </div>

               {/* Login Form Card */}
               <div className="relative group">
                  <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-3xl p-8 shadow-2xl hover:shadow-cyan-500/10 transition-all duration-500">
                     <div className="absolute inset-0 rounded-3xl bg-gradient-to-r from-cyan-400/20 via-purple-400/20 to-pink-400/20 opacity-0 group-hover:opacity-50 transition-opacity duration-500 -z-10 blur-xl"></div>

                     {error && (
                        <div className="mb-6 p-4 bg-gradient-to-r from-red-500/20 to-pink-500/20 backdrop-blur-sm border border-red-400/30 rounded-2xl">
                           <div className="flex items-center space-x-3">
                              <img src="/icons/alert.svg" alt="Alert" className="w-5 h-5 text-red-400" />
                              <p className="text-red-300 font-medium">{error}</p>
                           </div>
                        </div>
                     )}

                     {/* Login Form */}
                     <form onSubmit={submitHandler} className="space-y-6">
                        <div className="space-y-2 group/email">
                           <label htmlFor="email" className="block text-sm font-medium text-gray-300 text-left">
                              Email
                           </label>
                           <div className="relative">
                              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none z-10">
                                 <AtSign className="w-5 h-5 text-gray-400 transition-all duration-300 group-focus-within/email:invert group-focus-within/email:brightness-0 group-focus-within/email:drop-shadow-[0_0_1px_rgba(255,255,255,0.8)]" />
                              </div>
                              <input
                                 type="email"
                                 id="email"
                                 name="email"
                                 value={email}
                                 onChange={(e) => setEmail(e.target.value)}
                                 required
                                 className="w-full pl-10 pr-4 py-3 bg-white/5 backdrop-blur-sm border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/50 focus:border-cyan-400/50 transition-all duration-300"
                                 placeholder="Enter your email"
                              />
                           </div>
                        </div>

                        <div className="space-y-2 group/password">
                           <label htmlFor="password" className="block text-sm font-medium text-gray-300 text-left">
                              Password
                           </label>
                           <div className="relative">
                              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none z-10">
                                 <Lock className="w-5 h-5 text-gray-400 transition-all duration-300 group-focus-within/password:invert group-focus-within/password:brightness-0 group-focus-within/password:drop-shadow-[0_0_1px_rgba(255,255,255,0.8)]" />
                              </div>
                              <input
                                 type={showPassword ? "text" : "password"}
                                 id="password"
                                 name="password"
                                 value={password}
                                 onChange={(e) => setPassword(e.target.value)}
                                 required
                                 className="w-full pl-10 pr-12 py-3 bg-white/5 backdrop-blur-sm border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/50 focus:border-cyan-400/50 transition-all duration-300"
                                 placeholder="Enter your password"
                              />
                              <button
                                 type="button"
                                 onClick={() => setShowPassword(!showPassword)}
                                 className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-white transition-colors cursor-pointer"
                              >
                                 {showPassword ? (
                                    <Eye className="w-5 h-5" />
                                 ) : (
                                    <EyeOff className="w-5 h-5" />
                                 )}
                              </button>
                           </div>
                        </div>

                        <button
                           type="submit"
                           disabled={loading}
                           className="group/signin relative w-full px-8 py-4 bg-gradient-to-r from-cyan-500 to-purple-500 rounded-xl text-white font-semibold hover:from-cyan-400 hover:to-purple-400 transition-all duration-300 shadow-lg hover:shadow-cyan-500/50 transform hover:scale-105 disabled:opacity-50 disabled:transform-none cursor-pointer"
                        >
                           <div className="absolute inset-0 bg-gradient-to-r from-white/0 to-white/0 group-hover:from-white/10 group-hover/signin:to-white/10 rounded-xl transition-all duration-300"></div>
                           <div className="relative flex items-center justify-center space-x-2">
                              {loading ? (
                                 <>
                                    <LoaderCircle className="w-5 h-5 animate-spin" />
                                    <span className="text-lg">Signing In...</span>
                                 </>
                              ) : (
                                 <>
                                    <span className="text-lg">Sign In</span>
                                    <LogIn className="w-5 h-5 group-hover/signin:translate-x-1 transition-transform" />
                                 </>
                              )}
                           </div>
                        </button>
                     </form>
                     <div className="mt-2 text-right">
                        <Link
                           to="/forgot-password"
                           className="text-sm text-cyan-400 hover:text-cyan-300 transition-colors duration-300 hover:underline"
                        >
                           Forgot Password?
                        </Link>
                     </div>

                     <div className="mt-8 text-center">
                        <p className="text-gray-400">
                           Don't have an account?{' '}
                           <Link
                              to="/register"
                              state={{ fromLogin: true }}
                              className="text-cyan-400 hover:text-cyan-300 font-medium transition-colors duration-300 hover:underline"
                           >
                              Register here
                           </Link>
                        </p>
                     </div>

                     <div className="mt-4 text-center">
                        <Link
                           to="/"
                           className="group/inner inline-flex items-center space-x-2 text-gray-400 hover:text-white transition-colors duration-300"
                        >
                           <ArrowLeft className="w-4 h-4 group-hover/inner:translate-x-1 transition-transform" />
                           <span>Back to Home</span>
                        </Link>
                     </div>
                  </div>
               </div>
            </div>
         </div>
      </div>
   );
};

export default LoginPage;
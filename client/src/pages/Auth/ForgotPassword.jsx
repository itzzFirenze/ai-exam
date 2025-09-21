import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AtSign, Lock, Eye, EyeOff, ArrowLeft, LoaderCircle, Shield, CheckCircle } from 'lucide-react';
import { sendOTP, verifyOTPAndResetPassword, clearForgotPasswordErrors, resetForgotPasswordState } from '../../redux/actions/authActions'
import { useNavigate } from 'react-router-dom';

const ForgotPassword = () => {
   const [step, setStep] = useState(1);
   const [email, setEmail] = useState('');
   const [otp, setOtp] = useState('');
   const [newPassword, setNewPassword] = useState('');
   const [confirmPassword, setConfirmPassword] = useState('');
   const [showPassword, setShowPassword] = useState(false);
   const [showConfirmPassword, setShowConfirmPassword] = useState(false);
   const [localError, setLocalError] = useState('');

   const dispatch = useDispatch();
   const navigate = useNavigate();

   const forgotPassword = useSelector((state) => state.forgotPassword);
   const { loading, error, success, otpSent, message } = forgotPassword;

   useEffect(() => {
      dispatch(resetForgotPasswordState());

      return () => {
         dispatch(resetForgotPasswordState());
      };
   }, [dispatch]);

   useEffect(() => {
      if (otpSent && step === 1) {
         setStep(2);
      }
   }, [otpSent, step]);

   useEffect(() => {
      if (success) {
         const timer = setTimeout(() => {
            dispatch(resetForgotPasswordState());
            navigate('/login');
         }, 2000);

         return () => clearTimeout(timer);
      }
   }, [success, navigate, dispatch]);
   const handleSendOTP = (e) => {
      e.preventDefault();
      setLocalError('');

      if (!email) {
         setLocalError('Please enter your email address');
         return;
      }

      dispatch(sendOTP(email));
   };

   const handleResetPassword = (e) => {
      e.preventDefault();
      setLocalError('');

      if (newPassword !== confirmPassword) {
         setLocalError('Passwords do not match!');
         return;
      }

      if (newPassword.length < 6) {
         setLocalError('Password must be at least 6 characters long!');
         return;
      }

      if (!otp) {
         setLocalError('Please enter the OTP');
         return;
      }

      dispatch(verifyOTPAndResetPassword(email, otp, newPassword));
   };

   const handleBackToStep1 = () => {
      setStep(1);
      setOtp('');
      setNewPassword('');
      setConfirmPassword('');
      setLocalError('');
      dispatch(clearForgotPasswordErrors());
   };

   const displayError = localError || error;

   return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 relative overflow-hidden">
         <div className="absolute inset-0 bg-grid-white/[0.02] bg-[size:60px_60px]"></div>

         {/* Main content */}
         <div className="relative z-10 container mx-auto px-6 py-12 flex items-center justify-center min-h-screen">
            <div className="w-full max-w-md">
               {/* Header */}
               <div className="text-center mb-8">
                  <h1 className="text-4xl md:text-5xl font-bold min-h-16 mb-4 bg-gradient-to-r from-white via-cyan-200 to-purple-200 bg-clip-text text-transparent">
                     {step === 1 ? 'Forgot Password?' : 'Reset Password'}
                  </h1>
                  <p className="text-gray-300 text-lg">
                     {step === 1
                        ? "Enter your email to receive an OTP"
                        : "Enter the OTP and your new password"
                     }
                  </p>
               </div>

               {/* Form Card */}
               <div className="relative group">
                  <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-3xl p-8 shadow-2xl hover:shadow-cyan-500/10 transition-all duration-500">
                     <div className="absolute inset-0 rounded-3xl bg-gradient-to-r from-cyan-400/20 via-purple-400/20 to-pink-400/20 opacity-0 group-hover:opacity-50 transition-opacity duration-500 -z-10 blur-xl"></div>

                     {displayError && (
                        <div className="mb-6 p-4 bg-gradient-to-r from-red-500/20 to-pink-500/20 backdrop-blur-sm border border-red-400/30 rounded-2xl">
                           <div className="flex items-center space-x-3">
                              <div className="w-5 h-5 rounded-full bg-red-400 flex items-center justify-center">
                                 <span className="text-xs text-white font-bold">!</span>
                              </div>
                              <p className="text-red-300 font-medium">{displayError}</p>
                           </div>
                        </div>
                     )}

                     {success && (
                        <div className="mb-6 p-4 bg-gradient-to-r from-green-500/20 to-emerald-500/20 backdrop-blur-sm border border-green-400/30 rounded-2xl">
                           <div className="flex items-center space-x-3">
                              <CheckCircle className="w-5 h-5 text-green-400" />
                              <p className="text-green-300 font-medium">{message}</p>
                           </div>
                        </div>
                     )}

                     {message && !displayError && !success && otpSent && (
                        <div className="mb-6 p-4 bg-gradient-to-r from-blue-500/20 to-cyan-500/20 backdrop-blur-sm border border-blue-400/30 rounded-2xl">
                           <div className="flex items-center space-x-3">
                              <Shield className="w-5 h-5 text-blue-400" />
                              <p className="text-blue-300 font-medium">{message}</p>
                           </div>
                        </div>
                     )}

                     {step === 1 ? (
                        // Step 1: Email Input
                        <form onSubmit={handleSendOTP} className="space-y-6">
                           <div className="space-y-2 group/email">
                              <label htmlFor="email" className="block text-sm font-medium text-gray-300 text-left">
                                 Email Address
                              </label>
                              <div className="relative">
                                 <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none z-10">
                                    <AtSign className="w-5 h-5 text-gray-400 transition-all duration-300 group-focus-within/email:text-cyan-400" />
                                 </div>
                                 <input
                                    type="email"
                                    id="email"
                                    name="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                    className="w-full pl-10 pr-4 py-3 bg-white/5 backdrop-blur-sm border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/50 focus:border-cyan-400/50 transition-all duration-300"
                                    placeholder="Enter your registered email"
                                 />
                              </div>
                           </div>

                           <button
                              type="submit"
                              disabled={loading || !email}
                              className="group/sendotp relative w-full px-8 py-4 bg-gradient-to-r from-cyan-500 to-purple-500 rounded-xl text-white font-semibold hover:from-cyan-400 hover:to-purple-400 transition-all duration-300 shadow-lg hover:shadow-cyan-500/50 transform hover:scale-105 disabled:opacity-50 disabled:transform-none cursor-pointer"
                           >
                              <div className="absolute inset-0 bg-gradient-to-r from-white/0 to-white/0 group-hover/sendotp:from-white/10 group-hover/sendotp:to-white/10 rounded-xl transition-all duration-300"></div>
                              <div className="relative flex items-center justify-center space-x-2">
                                 {loading ? (
                                    <>
                                       <LoaderCircle className="w-5 h-5 animate-spin" />
                                       <span className="text-lg">Sending OTP...</span>
                                    </>
                                 ) : (
                                    <>
                                       <span className="text-lg">Send OTP</span>
                                       <Shield className="w-5 h-5" />
                                    </>
                                 )}
                              </div>
                           </button>
                        </form>
                     ) : (
                        // Step 2: OTP and Password Reset
                        <form onSubmit={handleResetPassword} className="space-y-6">
                           <div className="space-y-2 group/otp">
                              <label htmlFor="otp" className="block text-sm font-medium text-gray-300 text-left">
                                 Enter OTP
                              </label>
                              <div className="relative">
                                 <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none z-10">
                                    <Shield className="w-5 h-5 text-gray-400 transition-all duration-300 group-focus-within/otp:text-cyan-400" />
                                 </div>
                                 <input
                                    type="text"
                                    id="otp"
                                    name="otp"
                                    value={otp}
                                    onChange={(e) => setOtp(e.target.value)}
                                    required
                                    maxLength={6}
                                    className="w-full pl-10 pr-4 py-3 bg-white/5 backdrop-blur-sm border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/50 focus:border-cyan-400/50 transition-all duration-300 text-center tracking-widest"
                                    placeholder="Enter 6-digit OTP"
                                 />
                              </div>
                           </div>

                           <div className="space-y-2 group/newpassword">
                              <label htmlFor="newPassword" className="block text-sm font-medium text-gray-300 text-left">
                                 New Password
                              </label>
                              <div className="relative">
                                 <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none z-10">
                                    <Lock className="w-5 h-5 text-gray-400 transition-all duration-300 group-focus-within/newpassword:text-cyan-400" />
                                 </div>
                                 <input
                                    type={showPassword ? "text" : "password"}
                                    id="newPassword"
                                    name="newPassword"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    required
                                    className="w-full pl-10 pr-12 py-3 bg-white/5 backdrop-blur-sm border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/50 focus:border-cyan-400/50 transition-all duration-300"
                                    placeholder="Enter new password"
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

                           <div className="space-y-2 group/confirmpassword">
                              <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-300 text-left">
                                 Confirm New Password
                              </label>
                              <div className="relative">
                                 <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none z-10">
                                    <Lock className="w-5 h-5 text-gray-400 transition-all duration-300 group-focus-within/confirmpassword:text-cyan-400" />
                                 </div>
                                 <input
                                    type={showConfirmPassword ? "text" : "password"}
                                    id="confirmPassword"
                                    name="confirmPassword"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    required
                                    className="w-full pl-10 pr-12 py-3 bg-white/5 backdrop-blur-sm border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/50 focus:border-cyan-400/50 transition-all duration-300"
                                    placeholder="Confirm new password"
                                 />
                                 <button
                                    type="button"
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-white transition-colors cursor-pointer"
                                 >
                                    {showConfirmPassword ? (
                                       <Eye className="w-5 h-5" />
                                    ) : (
                                       <EyeOff className="w-5 h-5" />
                                    )}
                                 </button>
                              </div>
                           </div>

                           <button
                              type="submit"
                              disabled={loading || !otp || !newPassword || !confirmPassword}
                              className="group/reset relative w-full px-8 py-4 bg-gradient-to-r from-cyan-500 to-purple-500 rounded-xl text-white font-semibold hover:from-cyan-400 hover:to-purple-400 transition-all duration-300 shadow-lg hover:shadow-cyan-500/50 transform hover:scale-105 disabled:opacity-50 disabled:transform-none cursor-pointer"
                           >
                              <div className="absolute inset-0 bg-gradient-to-r from-white/0 to-white/0 group-hover/reset:from-white/10 group-hover/reset:to-white/10 rounded-xl transition-all duration-300"></div>
                              <div className="relative flex items-center justify-center space-x-2">
                                 {loading ? (
                                    <>
                                       <LoaderCircle className="w-5 h-5 animate-spin" />
                                       <span className="text-lg">Resetting Password...</span>
                                    </>
                                 ) : (
                                    <>
                                       <span className="text-lg">Reset Password</span>
                                       <CheckCircle className="w-5 h-5 group-hover/reset:scale-110 transition-transform" />
                                    </>
                                 )}
                              </div>
                           </button>

                           <button
                              type="button"
                              onClick={handleBackToStep1}
                              className="cursor-pointer w-full text-center text-gray-400 hover:text-cyan-400 transition-colors duration-300 underline"
                           >
                              Change email address
                           </button>
                        </form>
                     )}

                     <div className="mt-8 text-center">
                        <p className="text-gray-400">
                           Remember your password?{' '}
                           <a
                              href="/login"
                              className="text-cyan-400 hover:text-cyan-300 font-medium transition-colors duration-300 hover:underline"
                           >
                              Back to Login
                           </a>
                        </p>
                     </div>

                     <div className="mt-4 text-center">
                        <a
                           href="/"
                           className="group/inner inline-flex items-center space-x-2 text-gray-400 hover:text-white transition-colors duration-300"
                        >
                           <ArrowLeft className="w-4 h-4 group-hover/inner:-translate-x-1 transition-transform" />
                           <span>Back to Home</span>
                        </a>
                     </div>
                  </div>
               </div>
            </div>
         </div>
      </div>
   );
};

export default ForgotPassword;
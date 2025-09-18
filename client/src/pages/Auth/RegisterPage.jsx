import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { register } from '../../redux/actions/authActions';
import axios from 'axios';
import { CheckCircle, UserRound, AtSign, Lock, IdCard, Calendar1, Layers, Eye, EyeOff, Phone, Building, ChevronDown, ChevronUp, UserRoundPlus, ArrowLeft, LoaderCircle } from 'lucide-react';
import { PiStudent } from "react-icons/pi";

const RegisterPage = () => {
   const [role, setRole] = useState('student');
   const [firstName, setFirstName] = useState('');
   const [lastName, setLastName] = useState('');
   const [email, setEmail] = useState('');
   const [password, setPassword] = useState('');
   const [confirmPassword, setConfirmPassword] = useState('');
   const [showPassword, setShowPassword] = useState(false);
   const [showConfirmPassword, setShowConfirmPassword] = useState(false);
   const [isDropdownOpen, setIsDropdownOpen] = useState(false);
   const [message, setMessage] = useState(null);

   const [registrationNo, setRegistrationNo] = useState('');
   const [courseId, setCourseId] = useState('');
   const [currentSemester, setCurrentSemester] = useState('');
   const [courses, setCourses] = useState([]);

   const [teacherId, setTeacherId] = useState('');
   const [contactEmail, setContactEmail] = useState('');
   const [phone, setPhone] = useState('');
   const [department, setDepartment] = useState('');

   const dispatch = useDispatch();
   const navigate = useNavigate();

   const userRegister = useSelector((state) => state.userRegister);
   const { loading, error, success } = userRegister;

   const selectedCourse = courses.find(course => course._id === courseId);
   const maxSemester = selectedCourse ? (selectedCourse.durationYears * selectedCourse.semestersPerYear) : null;

   const capitalizeFirstLetter = (str) => {
      if (!str) return str;
      return str.charAt(0).toUpperCase() + str.slice(1);
   };

   const toUpperCase = (str) => {
      return str.toUpperCase();
   };

   const getSelectedCourseName = () => {
      if (!courseId) return "Select a course";
      const selectedCourse = courses.find(course => course._id === courseId);
      return selectedCourse ? `${selectedCourse.name} (${selectedCourse.code})` : "Select a course";
   };

   const handleCourseSelect = (selectedCourseId) => {
      setCourseId(selectedCourseId);
      setIsDropdownOpen(false);

      const newSelectedCourse = courses.find(course => course._id === selectedCourseId);
      if (newSelectedCourse) {
         const newMaxSemester = newSelectedCourse.durationYears * newSelectedCourse.semestersPerYear;
         const currentSemesterValue = parseInt(currentSemester) || 0;
         if (currentSemesterValue > newMaxSemester) {
            setCurrentSemester('1');
         }
      }
   };

   // Semester increment/decrement functions
   const handleSemesterIncrement = () => {
      const currentValue = parseInt(currentSemester) || 0;
      if (maxSemester && currentValue < maxSemester) {
         setCurrentSemester((currentValue + 1).toString());
      } else if (!maxSemester && currentValue < 20) {
         setCurrentSemester((currentValue + 1).toString());
      }
   };

   const handleSemesterDecrement = () => {
      const currentValue = parseInt(currentSemester) || 0;
      if (currentValue > 1) {
         setCurrentSemester((currentValue - 1).toString());
      }
   };

   const handleSemesterChange = (e) => {
      const value = e.target.value;
      if (value === '') {
         setCurrentSemester(value);
         return;
      }

      const numValue = parseInt(value);
      if (!isNaN(numValue) && numValue >= 1) {
         if (!maxSemester || numValue <= maxSemester) {
            setCurrentSemester(value);
         }
      }
   };

   useEffect(() => {
      const handleClickOutside = (event) => {
         if (isDropdownOpen && !event.target.closest('.relative')) {
            setIsDropdownOpen(false);
         }
      };

      document.addEventListener('mousedown', handleClickOutside);
      return () => {
         document.removeEventListener('mousedown', handleClickOutside);
      };
   }, [isDropdownOpen]);

   useEffect(() => {
      const fetchCourses = async () => {
         try {
            const { data } = await axios.get('/api/courses');
            setCourses(data);
            if (data.length > 0) {
               setCourseId(data[0]._id);
            }
         } catch (error) {
            console.error('Error fetching courses:', error);
            setMessage('Error loading courses. Please try again later.');
         }
      };
      fetchCourses();
   }, []);

   useEffect(() => {
      if (success) {
         if (role === 'student') {
            navigate('/student/dashboard');
         } else if (role === 'teacher') {
            setMessage('Teacher registration submitted successfully. Awaiting Admin verification.');
            window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
            
            const timer = setTimeout(() => {
               navigate('/');
            }, 3000);
            
            return () => clearTimeout(timer);
         }
      }
   }, [navigate, success, role]);

   const submitHandler = (e) => {
      e.preventDefault();
      setMessage(null);

      if (password !== confirmPassword) {
         window.scrollTo(0.0, { behavior: "smooth" });
         setMessage('Passwords do not match');
         return;
      }

      if (role === 'student' && maxSemester && parseInt(currentSemester) > maxSemester) {
         setMessage(`Current semester cannot exceed ${maxSemester} for the selected course`);
         return;
      }

      let userData = {
         firstName,
         lastName,
         email,
         password,
      };

      if (role === 'student') {
         userData = {
            ...userData,
            registrationNo,
            courseId,
            currentSemester: Number(currentSemester),
         };
      } else if (role === 'teacher') {
         userData = {
            ...userData,
            teacherId,
            contactEmail: contactEmail || email,
            phone,
            department,
         };
      }

      dispatch(register(userData, role));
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
            <div className="w-full max-w-2xl">
               {/* Header */}
               <div className="text-center mb-8">
                  <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-white via-cyan-200 to-purple-200 bg-clip-text text-transparent">
                     Create Account
                  </h1>
                  <p className="text-gray-300 text-lg">
                     Join our learning platform
                  </p>
               </div>

               {/* Register Form Card */}
               <div className="relative group">
                  <div className="bg-white/10 border border-white/20 rounded-3xl p-8 shadow-2xl hover:shadow-cyan-500/10 transition-all duration-500">
                     <div className="absolute inset-0 rounded-3xl bg-gradient-to-r from-cyan-400/20 via-purple-400/20 to-pink-400/20 opacity-0 group-hover:opacity-50 transition-opacity duration-500 -z-10 blur-xl"></div>

                     {message && (
                        <div className={`mb-6 p-4 backdrop-blur-sm border rounded-2xl ${message.includes('match') || message.includes('Error') || message.includes('exceed')
                           ? 'bg-gradient-to-r from-red-500/20 to-pink-500/20 border-red-400/30'
                           : 'bg-gradient-to-r from-green-500/20 to-emerald-500/20 border-green-400/30'
                           }`}>
                           <div className="flex items-center space-x-3">
                              <img
                                 src={message.includes('match') || message.includes('Error') || message.includes('exceed') ? "/icons/alert.svg" : "/icons/success.svg"}
                                 alt="Status"
                                 className={`w-5 h-5 ${message.includes('match') || message.includes('Error') || message.includes('exceed') ? 'text-red-400' : 'text-green-400'}`}
                              />
                              <p className={`font-medium ${message.includes('match') || message.includes('Error') || message.includes('exceed') ? 'text-red-300' : 'text-green-300'}`}>
                                 {message}
                              </p>
                           </div>
                        </div>
                     )}

                     {error && (
                        <div className="mb-6 p-4 bg-gradient-to-r from-red-500/20 to-pink-500/20 backdrop-blur-sm border border-red-400/30 rounded-2xl">
                           <div className="flex items-center space-x-3">
                              <img src="/icons/alert.svg" alt="Error" className="w-5 h-5 text-red-400" />
                              <p className="text-red-300 font-medium">{error}</p>
                           </div>
                        </div>
                     )}

                     <div className="mb-8">
                        <label className="block text-sm font-medium text-gray-300 text-left mb-4">
                           Register as:
                        </label>
                        <div className="flex gap-4">
                           <button
                              type="button"
                              onClick={() => setRole('student')}
                              className={`flex-1 px-6 py-4 cursor-pointer rounded-xl font-semibold transition-all duration-300 border-2 ${role === 'student'
                                 ? 'bg-gradient-to-r from-cyan-500/20 to-blue-500/20 border-cyan-400/50 text-cyan-300 shadow-lg shadow-cyan-500/25'
                                 : 'bg-white/5 border-white/20 text-gray-300 hover:border-cyan-400/30 hover:text-cyan-400'
                                 }`}
                           >
                              <div className="flex items-center justify-center space-x-2">
                                 <PiStudent className={`w-5 h-5 transition duration-300 ${role === 'student' ? 'invert brightness-0 drop-shadow-[0_0_1px_rgba(255,255,255,0.8)]' : 'invert-0'}`} />
                                 <span>Student</span>
                              </div>
                           </button>
                           <button
                              type="button"
                              onClick={() => setRole('teacher')}
                              className={`flex-1 px-6 py-4 cursor-pointer rounded-xl font-semibold transition-all duration-300 border-2 ${role === 'teacher'
                                 ? 'bg-gradient-to-r from-purple-500/20 to-pink-500/20 border-purple-400/50 text-purple-300 shadow-lg shadow-purple-500/25'
                                 : 'bg-white/5 border-white/20 text-gray-300 hover:border-purple-400/30 hover:text-purple-400'
                                 }`}
                           >
                              <div className="flex items-center justify-center space-x-2">
                                 <img
                                    src="/icons/teacher.svg"
                                    alt="Teacher"
                                    className={`w-5 h-5 transition duration-300 ${role === 'teacher' ? 'invert brightness-0 drop-shadow-[0_0_1px_rgba(255,255,255,0.8)]' : 'invert-0'}`} />
                                 <span>Teacher</span>
                              </div>
                           </button>
                        </div>
                     </div>

                     {/* Registration Form */}
                     <form onSubmit={submitHandler} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 z-10">
                           <div className="space-y-2 group/first">
                              <label htmlFor="firstName" className="block text-sm font-medium text-gray-300 text-left">
                                 First Name
                              </label>
                              <div className="relative">
                                 <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none z-10">
                                    <UserRound className="w-5 h-5 transition-all duration-300 group-focus-within/first:invert group-focus-within/first:brightness-0 group-focus-within/first:drop-shadow-[0_0_1px_rgba(255,255,255,0.8)] text-gray-400" />
                                 </div>
                                 <input
                                    type="text"
                                    id="firstName"
                                    name="firstName"
                                    value={firstName}
                                    onChange={(e) => setFirstName(capitalizeFirstLetter(e.target.value))}
                                    required
                                    className="w-full pl-10 pr-4 py-3 bg-white/5 backdrop-blur-sm border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/50 focus:border-cyan-400/50 transition-all duration-300"
                                    placeholder="Enter first name"
                                 />
                              </div>
                           </div>

                           <div className="space-y-2 group/last">
                              <label htmlFor="lastName" className="block text-sm font-medium text-gray-300 text-left">
                                 Last Name
                              </label>
                              <div className="relative">
                                 <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none z-10">
                                    <UserRound className="w-5 h-5 transition-all duration-300 group-focus-within/last:invert group-focus-within/last:brightness-0 group-focus-within/last:drop-shadow-[0_0_1px_rgba(255,255,255,0.8)] text-gray-400" />
                                 </div>
                                 <input
                                    type="text"
                                    id="lastName"
                                    name="lastName"
                                    value={lastName}
                                    onChange={(e) => setLastName(capitalizeFirstLetter(e.target.value))}
                                    required
                                    className="w-full pl-10 pr-4 py-3 bg-white/5 backdrop-blur-sm border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/50 focus:border-cyan-400/50 transition-all duration-300"
                                    placeholder="Enter last name"
                                 />
                              </div>
                           </div>
                        </div>

                        <div className="space-y-2 group/email">
                           <label htmlFor="email" className="block text-sm font-medium text-gray-300 text-left">
                              Email Address
                           </label>
                           <div className="relative">
                              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none z-10">
                                 <AtSign className="w-5 h-5 transition-all duration-300 group-focus-within/email:invert group-focus-within/email:brightness-0 group-focus-within/email:drop-shadow-[0_0_1px_rgba(255,255,255,0.8)] text-gray-400" />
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

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                           <div className="space-y-2 group/pword">
                              <label htmlFor="password" className="block text-sm font-medium text-gray-300 text-left">
                                 Password
                              </label>
                              <div className="relative">
                                 <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none z-10">
                                    <Lock className="w-5 h-5 transition-all duration-300 group-focus-within/pword:invert group-focus-within/pword:brightness-0 group-focus-within/pword:drop-shadow-[0_0_1px_rgba(255,255,255,0.8)] text-gray-400" />
                                 </div>
                                 <input
                                    type={showPassword ? "text" : "password"}
                                    id="password"
                                    name="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    className="w-full pl-10 pr-12 py-3 bg-white/5 backdrop-blur-sm border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/50 focus:border-cyan-400/50 transition-all duration-300"
                                    placeholder="Enter password"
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

                           <div className="space-y-2 group/pword2">
                              <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-300 text-left">
                                 Confirm Password
                              </label>
                              <div className="relative">
                                 <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none z-10">
                                    <Lock className="w-5 h-5 transition-all duration-300 group-focus-within/pword2:invert group-focus-within/pword2:brightness-0 group-focus-within/pword2:drop-shadow-[0_0_1px_rgba(255,255,255,0.8)] text-gray-400" />
                                 </div>
                                 <input
                                    type={showConfirmPassword ? "text" : "password"}
                                    id="confirmPassword"
                                    name="confirmPassword"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    required
                                    className="w-full pl-10 pr-12 py-3 bg-white/5 backdrop-blur-sm border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/50 focus:border-cyan-400/50 transition-all duration-300"
                                    placeholder="Confirm password"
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
                        </div>

                        {role === 'student' && (
                           <>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                 <div className="space-y-2 group/reg">
                                    <label htmlFor="registrationNo" className="block text-sm font-medium text-gray-300 text-left">
                                       Registration No.
                                    </label>
                                    <div className="relative">
                                       <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none z-10">
                                          <IdCard className="w-5 h-5 transition-all duration-300 group-focus-within/reg:invert group-focus-within/reg:brightness-0 group-focus-within/reg:drop-shadow-[0_0_1px_rgba(255,255,255,0.8)] text-gray-400" />
                                       </div>
                                       <input
                                          type="text"
                                          id="registrationNo"
                                          name="registrationNo"
                                          value={registrationNo}
                                          onChange={(e) => setRegistrationNo(toUpperCase(e.target.value))}
                                          required
                                          className="w-full pl-10 pr-4 py-3 bg-white/5 backdrop-blur-sm border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/50 focus:border-cyan-400/50 transition-all duration-300"
                                          placeholder="Enter registration no."
                                       />
                                    </div>
                                 </div>

                                 <div className="space-y-2 group/sem">
                                    <label htmlFor="currentSemester" className="block text-sm font-medium text-gray-300 text-left">
                                       Current Semester
                                       {maxSemester && (
                                          <span className="text-gray-400 text-xs ml-2">(Max: {maxSemester})</span>
                                       )}
                                    </label>
                                    <div className="relative">
                                       <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none z-10">
                                          <Calendar1 className="w-5 h-5 transition-all duration-300 group-focus-within/sem:invert group-focus-within/sem:brightness-0 group-focus-within/sem:drop-shadow-[0_0_1px_rgba(255,255,255,0.8)] text-gray-400" />
                                       </div>
                                       <input
                                          type="text"
                                          id="currentSemester"
                                          name="currentSemester"
                                          value={currentSemester}
                                          onChange={handleSemesterChange}
                                          required
                                          className="w-full pl-10 pr-12 py-3 bg-white/5 backdrop-blur-sm border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/50 focus:border-cyan-400/50 transition-all duration-300"
                                          placeholder={maxSemester ? `1-${maxSemester}` : "Enter semester"}
                                       />
                                       <div className="absolute right-2 top-1/2 transform -translate-y-1/2 flex flex-col">
                                          <button
                                             type="button"
                                             onClick={handleSemesterIncrement}
                                             className="px-1 py-0.5 hover:bg-white/10 rounded transition-all duration-200 cursor-pointer"
                                          >
                                             <ChevronUp className="w-4 h-4 text-white/70 hover:text-white" />
                                          </button>
                                          <button
                                             type="button"
                                             onClick={handleSemesterDecrement}
                                             className="px-1 py-0.5 hover:bg-white/10 rounded transition-all duration-200 cursor-pointer"
                                          >
                                             <ChevronDown className="w-4 h-4 text-white/70 hover:text-white" />
                                          </button>
                                       </div>
                                    </div>
                                    {maxSemester && parseInt(currentSemester) > maxSemester && (
                                       <p className="text-red-400 text-xs mt-1">
                                          Semester cannot exceed {maxSemester} for this course
                                       </p>
                                    )}
                                 </div>
                              </div>

                              <div className="space-y-2 group/course">
                                 <label htmlFor="course" className="block text-sm font-medium text-gray-300 text-left">
                                    Course
                                 </label>

                                 {courses.length === 0 ? (
                                    <div className="bg-white/10 border border-white/20 rounded-2xl px-4 py-4 h-14 flex items-center">
                                       <p className="text-white/70">Loading courses...</p>
                                    </div>
                                 ) : (
                                    <div className="relative w-full">
                                       <Layers
                                          className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none z-10 transition-all duration-300 group-focus-within/course:invert group-focus-within/course:brightness-0 group-focus-within/course:drop-shadow-[0_0_1px_rgba(255,255,255,0.8)]"
                                       />
                                       <button
                                          type="button"
                                          onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                                          className="w-full h-14 pl-12 pr-10 py-3 text-left bg-white/10 border border-white/20 rounded-2xl text-white focus:outline-none focus:border-cyan-400/50 focus:bg-white/15 transition-all appearance-none cursor-pointer"
                                       >
                                          {getSelectedCourseName()}
                                       </button>
                                       <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
                                          <ChevronDown
                                             className={`w-6 h-6 text-gray-400 transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : 'rotate-0'}`}
                                          />
                                       </div>

                                       {/* Dropdown Menu */}
                                       {isDropdownOpen && (
                                          <div className="absolute top-full mt-2 w-full z-50">
                                             <div className="backdrop-blur-2xl bg-white/20 border border-white/30 rounded-2xl p-2 shadow-2xl max-h-60 overflow-y-auto overflow-hidden">
                                                {courses.map(course => (
                                                   <div
                                                      key={course._id}
                                                      onClick={() => handleCourseSelect(course._id)}
                                                      className="p-3 text-white rounded-xl cursor-pointer hover:bg-white/20 transition-all duration-200 flex items-center justify-between"
                                                   >
                                                      <div>
                                                         <span className="block">{course.name} ({course.code})</span>
                                                         <span className="text-xs text-white/80 flex items-start">
                                                            {course.durationYears} years • {course.semestersPerYear} sem/year
                                                         </span>
                                                      </div>
                                                      {courseId === course._id && (
                                                         <CheckCircle className="w-4 h-4 text-green-400" />
                                                      )}
                                                   </div>
                                                ))}
                                             </div>
                                          </div>
                                       )}
                                    </div>
                                 )}
                              </div>
                           </>
                        )}

                        {role === 'teacher' && (
                           <>
                              <div className="space-y-2 group/teacher">
                                 <label htmlFor="teacherId" className="block text-sm font-medium text-gray-300 text-left">
                                    Teacher ID
                                 </label>
                                 <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                       <IdCard
                                          className="w-5 h-5 transition-all duration-300 group-focus-within/teacher:invert group-focus-within/teacher:brightness-0 z-10 text-gray-400" />
                                    </div>
                                    <input
                                       type="text"
                                       id="teacherId"
                                       name="teacherId"
                                       value={teacherId}
                                       onChange={(e) => setTeacherId(toUpperCase(e.target.value))}
                                       required
                                       className="w-full pl-10 pr-4 py-3 bg-white/5 backdrop-blur-sm border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/50 focus:border-cyan-400/50 transition-all duration-300"
                                       placeholder="Enter teacher ID"
                                    />
                                 </div>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                 <div className="space-y-2 group/contact">
                                    <label htmlFor="contactEmail" className="block text-sm font-medium text-gray-300 text-left">
                                       Contact Email <span className="text-gray-400">(Optional)</span>
                                    </label>
                                    <div className="relative">
                                       <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                          <AtSign
                                             className="w-5 h-5 transition-all duration-300 group-focus-within/contact:invert group-focus-within/contact:brightness-0 z-10 text-gray-400" />
                                       </div>
                                       <input
                                          type="email"
                                          id="contactEmail"
                                          name="contactEmail"
                                          value={contactEmail}
                                          onChange={(e) => setContactEmail(e.target.value)}
                                          className="w-full pl-10 pr-4 py-3 bg-white/5 backdrop-blur-sm border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/50 focus:border-cyan-400/50 transition-all duration-300"
                                          placeholder="Contact email"
                                       />
                                    </div>
                                 </div>

                                 <div className="space-y-2 group/phone">
                                    <label htmlFor="phone" className="block text-sm font-medium text-gray-300 text-left">
                                       Phone <span className="text-gray-400">(Optional)</span>
                                    </label>
                                    <div className="relative">
                                       <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                          <Phone
                                             className="w-5 h-5 transition-all duration-300 group-focus-within/phone:invert group-focus-within/phone:brightness-0 z-10 text-gray-400" />
                                       </div>
                                       <input
                                          type="tel"
                                          id="phone"
                                          name="phone"
                                          value={phone}
                                          onChange={(e) => setPhone(e.target.value)}
                                          className="w-full pl-10 pr-4 py-3 bg-white/5 backdrop-blur-sm border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/50 focus:border-cyan-400/50 transition-all duration-300"
                                          placeholder="Phone number"
                                       />
                                    </div>
                                 </div>
                              </div>

                              <div className="space-y-2 group/department">
                                 <label htmlFor="department" className="block text-sm font-medium text-gray-300 text-left">
                                    Department <span className="text-gray-400">(Optional)</span>
                                 </label>
                                 <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                       <Building
                                          className="w-5 h-5 transition-all duration-300 group-focus-within/department:invert group-focus-within/department:brightness-0 z-10 text-gray-400" />
                                    </div>
                                    <input
                                       type="text"
                                       id="department"
                                       name="department"
                                       value={department}
                                       onChange={(e) => setDepartment(e.target.value)}
                                       className="w-full pl-10 pr-4 py-3 bg-white/5 backdrop-blur-sm border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/50 focus:border-cyan-400/50 transition-all duration-300"
                                       placeholder="Department name"
                                    />
                                 </div>
                              </div>
                           </>
                        )}

                        <button
                           type="submit"
                           disabled={loading || (role === 'student' && maxSemester && parseInt(currentSemester) > maxSemester)}
                           className="cursor-pointer relative w-full px-8 py-4 bg-gradient-to-r from-cyan-500 to-purple-500 rounded-xl text-white font-semibold hover:from-cyan-400 hover:to-purple-400 transition-all duration-300 shadow-lg hover:shadow-cyan-500/50 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none group/signup"
                        >
                           <div className="absolute inset-0 bg-gradient-to-r from-white/0 to-white/0 group-hover:from-white/10 group-hover:to-white/10 rounded-xl transition-all duration-300"></div>
                           <div className="relative flex items-center justify-center space-x-2">
                              {loading ? (
                                 <>
                                    <LoaderCircle
                                       className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" />
                                    <span className="text-lg">Creating Account...</span>
                                 </>
                              ) : (
                                 <>
                                    <span className="text-lg">Create Account</span>
                                    <UserRoundPlus
                                       className="w-5 h-5 group-hover/signup:translate-x-1 transition-transform" />
                                 </>
                              )}
                           </div>
                        </button>
                     </form>

                     <div className="mt-8 text-center">
                        <p className="text-gray-400">
                           Already have an account?{' '}
                           <Link
                              to="/login"
                              className="text-cyan-400 hover:text-cyan-300 font-medium transition-colors duration-300 hover:underline"
                           >
                              Login here
                           </Link>
                        </p>
                     </div>

                     <div className="mt-4 text-center">
                        <Link
                           to="/"
                           className="group/inner inline-flex items-center space-x-2 text-gray-400 hover:text-white transition-colors duration-300"
                        >
                           <ArrowLeft className="w-4 h-4 brightness-0 invert-[0.6] group-hover/inner:invert duration-300 group-hover/inner:translate-x-1 transition-transform" />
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

export default RegisterPage;
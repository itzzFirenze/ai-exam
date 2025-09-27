import React, { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { User, Mail, BookOpen, ChevronDown, ChevronUp, ArrowLeft, Save, AlertCircle, Check, Eye, EyeOff, Phone, Building2, Lock } from 'lucide-react';
import { updateProfile, clearUpdateProfileErrors } from '../../redux/actions/authActions';
import axios from 'axios';

const EditProfile = () => {
   const dispatch = useDispatch();

   const userLogin = useSelector((state) => state.userLogin);
   const { userInfo } = userLogin;

   const updateProfileState = useSelector((state) => state.updateProfile);
   const { loading, error, success } = updateProfileState;

   const [formData, setFormData] = useState({
      firstName: '',
      lastName: '',
      // Student fields
      registrationNo: '',
      courseId: '',
      currentSemester: '',
      // Teacher fields
      contactEmail: '',
      phone: '',
      department: '',
      // Password fields
      oldPassword: '',
      newPassword: ''
   });

   const [showOldPassword, setShowOldPassword] = useState(false);
   const [showNewPassword, setShowNewPassword] = useState(false);
   const [showPasswordSection, setShowPasswordSection] = useState(false);
   const [courses, setCourses] = useState([]);
   const [coursesLoading, setCoursesLoading] = useState(false);
   const [isCourseDropdownOpen, setIsCourseDropdownOpen] = useState(false);
   const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0, width: 0, direction: 'down' });
   const [showSuccessMessage, setShowSuccessMessage] = useState(false);
   const [showErrorMessage, setShowErrorMessage] = useState(false);

   const successTimeoutRef = useRef(null);
   const errorTimeoutRef = useRef(null);

   const courseDropdownRef = useRef(null);
   const courseButtonRef = useRef(null);

   const isTeacher = userInfo?.role === 'teacher';
   const isStudent = userInfo?.role === 'student';

   useEffect(() => {
      if (userInfo && userInfo.profile) {
         setFormData({
            firstName: userInfo.profile.firstName || '',
            lastName: userInfo.profile.lastName || '',
            // Student fields
            registrationNo: userInfo.profile.registrationNo || '',
            courseId: userInfo.profile.course?._id || userInfo.profile.course || '',
            currentSemester: userInfo.profile.currentSemester || '',
            // Teacher fields
            contactEmail: userInfo.profile.contactEmail || '',
            phone: userInfo.profile.phone || '',
            department: userInfo.profile.department || '',
            // Password fields
            oldPassword: '',
            newPassword: ''
         });
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
   }, [userInfo]);

   // Fetch courses for students
   useEffect(() => {
      const fetchCourses = async () => {
         if (!isStudent) return;

         setCoursesLoading(true);
         try {
            const config = {
               headers: {
                  Authorization: `Bearer ${userInfo.token}`,
               },
            };
            const response = await axios.get('/api/courses', config);
            setCourses(response.data);
         } catch (error) {
            console.error('Error fetching courses:', error);
         } finally {
            setCoursesLoading(false);
         }
      };

      if (userInfo && userInfo.token) {
         fetchCourses();
      }
   }, [userInfo, isStudent]);

   useEffect(() => {
      dispatch(clearUpdateProfileErrors());
   }, [dispatch]);

   const updateDropdownPosition = () => {
      if (!courseButtonRef.current || !isCourseDropdownOpen) return;

      const rect = courseButtonRef.current.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      const spaceBelow = viewportHeight - rect.bottom;
      const spaceAbove = rect.top;
      const estimatedDropdownHeight = Math.min(courses.length * 56, 240);
      const spacing = 8;

      const direction = (spaceBelow < estimatedDropdownHeight && spaceAbove > estimatedDropdownHeight) ? 'up' : 'down';

      setDropdownPosition({
         top: direction === 'up'
            ? rect.top - estimatedDropdownHeight - spacing + window.scrollY
            : rect.bottom + spacing + window.scrollY,
         left: rect.left + window.scrollX,
         width: rect.width,
         direction
      });
   };

   useEffect(() => {
      const handleClickOutside = (event) => {
         if (courseDropdownRef.current && !courseDropdownRef.current.contains(event.target) &&
            courseButtonRef.current && !courseButtonRef.current.contains(event.target)) {
            setIsCourseDropdownOpen(false);
         }
      };

      const handleScroll = () => {
         if (isCourseDropdownOpen) {
            updateDropdownPosition();
         }
      };

      const handleResize = () => {
         if (isCourseDropdownOpen) {
            updateDropdownPosition();
         }
      };

      if (isCourseDropdownOpen) {
         document.addEventListener('mousedown', handleClickOutside);
         window.addEventListener('scroll', handleScroll);
         window.addEventListener('resize', handleResize);

         // Update position immediately when dropdown opens
         updateDropdownPosition();

         return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            window.removeEventListener('scroll', handleScroll);
            window.removeEventListener('resize', handleResize);
         };
      }
   }, [isCourseDropdownOpen, courses.length]);

   useEffect(() => {
      if (success) {
         setShowSuccessMessage(true);

         if (successTimeoutRef.current) {
            clearTimeout(successTimeoutRef.current);
         }

         successTimeoutRef.current = setTimeout(() => {
            setShowSuccessMessage(false);
         }, 3000);
      }

      return () => {
         if (successTimeoutRef.current) {
            clearTimeout(successTimeoutRef.current);
         }
      };
   }, [success]);

   useEffect(() => {
      if (error) {
         setShowErrorMessage(true);

         if (errorTimeoutRef.current) {
            clearTimeout(errorTimeoutRef.current);
         }

         errorTimeoutRef.current = setTimeout(() => {
            setShowErrorMessage(false);
         }, 3000);
      }

      return () => {
         if (errorTimeoutRef.current) {
            clearTimeout(errorTimeoutRef.current);
         }
      };
   }, [error]);

   const handleSuccessMessageDismiss = () => {
      setShowSuccessMessage(false);
      if (successTimeoutRef.current) {
         clearTimeout(successTimeoutRef.current);
      }
   };

   const handleErrorMessageDismiss = () => {
      setShowErrorMessage(false);
      if (errorTimeoutRef.current) {
         clearTimeout(errorTimeoutRef.current);
      }
   };

   const handleCurrentSemesterIncrement = () => {
      const currentValue = parseInt(formData.currentSemester) || 0;
      if (currentValue < 12) {
         setFormData({
            ...formData,
            currentSemester: currentValue + 1
         });
      }
   };

   const handleCurrentSemesterDecrement = () => {
      const currentValue = parseInt(formData.currentSemester) || 0;
      if (currentValue > 1) {
         setFormData({
            ...formData,
            currentSemester: currentValue - 1
         });
      }
   };

   const handleCurrentSemesterInputChange = (e) => {
      const value = e.target.value;
      if (value === '' || (!isNaN(value) && parseInt(value) >= 1 && parseInt(value) <= 12)) {
         setFormData({
            ...formData,
            currentSemester: value === '' ? '' : parseInt(value)
         });
      }
   };

   const handleChange = (e) => {
      setFormData({
         ...formData,
         [e.target.name]: e.target.value
      });
   };

   const handleSubmit = (e) => {
      e.preventDefault();

      // Create update object with only changed fields
      const updateData = {};

      // Common fields
      if (formData.firstName !== userInfo.profile.firstName) {
         updateData.firstName = formData.firstName;
      }
      if (formData.lastName !== userInfo.profile.lastName) {
         updateData.lastName = formData.lastName;
      }

      if (isStudent) {
         // Student specific fields
         if (formData.registrationNo !== userInfo.profile.registrationNo) {
            updateData.registrationNo = formData.registrationNo;
         }
         if (formData.courseId !== (userInfo.profile.course?._id || userInfo.profile.course)) {
            updateData.courseId = formData.courseId;
         }
         if (formData.currentSemester !== userInfo.profile.currentSemester) {
            updateData.currentSemester = parseInt(formData.currentSemester);
         }
      }

      if (isTeacher) {
         // Teacher specific fields
         if (formData.contactEmail !== userInfo.profile.contactEmail) {
            updateData.contactEmail = formData.contactEmail;
         }
         if (formData.phone !== userInfo.profile.phone) {
            updateData.phone = formData.phone;
         }
         if (formData.department !== userInfo.profile.department) {
            updateData.department = formData.department;
         }
      }

      if (formData.newPassword.trim() !== '') {
         if (formData.oldPassword.trim() === '') {
            alert('Please enter your current password to change it');
            return;
         }
         updateData.oldPassword = formData.oldPassword;
         updateData.newPassword = formData.newPassword;
      }

      if (Object.keys(updateData).length > 0) {
         dispatch(updateProfile(updateData));
      }
   };

   const getDashboardPath = () => {
      return isTeacher ? '/teacher/dashboard' : '/student/dashboard';
   };

   const getPageTitle = () => {
      return isTeacher ? 'Edit Teacher Profile' : 'Edit Student Profile';
   };

   const getPageSubtitle = () => {
      return isTeacher
         ? 'Update your personal information and contact details'
         : 'Update your personal information and academic details';
   };

   const getSelectedCourseName = () => {
      const selectedCourse = courses.find(course => course._id === formData.courseId);
      return selectedCourse ? `${selectedCourse.name} (${selectedCourse.code})` : 'Select course';
   };

   const handleCourseSelect = (course) => {
      setFormData({
         ...formData,
         courseId: course._id
      });
      setIsCourseDropdownOpen(false);
   };

   const handleCourseDropdownToggle = () => {
      setIsCourseDropdownOpen(!isCourseDropdownOpen);
   };

   return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 py-36 px-6">
         <div className="max-w-4xl mx-auto">
            {/* Header Section */}
            <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-3xl p-8 mb-5">
               <div className="flex items-center justify-between mb-6">
                  <Link
                     to={getDashboardPath()}
                     className="flex items-center space-x-2 text-white/70 hover:text-white transition-colors"
                  >
                     <ArrowLeft className="w-5 h-5" />
                     <span>Back to Dashboard</span>
                  </Link>
               </div>

               <div className="flex items-center space-x-4">
                  <div className="sm:w-16 sm:h-16 w-24 h-12 rounded-full bg-gradient-to-r from-cyan-500 to-purple-500 flex items-center justify-center">
                     <User className="sm:w-8 sm:h-8 w-6 h-6 text-white" />
                  </div>
                  <div>
                     <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
                        {getPageTitle()}
                     </h1>
                     <p className="text-white/70">
                        {getPageSubtitle()}
                     </p>
                  </div>
               </div>
            </div>

            {/* Success Message */}
            {success && showSuccessMessage && (
               <div className="backdrop-blur-2xl bg-green-500/20 border border-green-400/30 rounded-2xl p-6 mb-6 relative">
                  <div className="flex items-center justify-between">
                     <div className="flex items-center space-x-3">
                        <Check className="w-6 h-6 text-green-400" />
                        <div>
                           <p className="text-green-300 font-semibold">Profile Updated Successfully!</p>
                           <p className="text-green-200/80 text-sm">Your changes have been saved.</p>
                        </div>
                     </div>
                     <button
                        onClick={handleSuccessMessageDismiss}
                        className="text-green-300 hover:text-green-400 transition-colors ml-4"
                     >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                     </button>
                  </div>
               </div>
            )}

            {/* Error Message */}
            {error && showErrorMessage && (
               <div className="backdrop-blur-2xl bg-red-500/20 border border-red-400/30 rounded-2xl p-6 mb-6 relative">
                  <div className="flex items-center justify-between">
                     <div className="flex items-center space-x-3">
                        <AlertCircle className="w-6 h-6 text-red-400" />
                        <div>
                           <p className="text-red-300 font-semibold">Update Failed</p>
                           <p className="text-red-200/80 text-sm">{error}</p>
                        </div>
                     </div>
                     <button
                        onClick={handleErrorMessageDismiss}
                        className="text-red-300 hover:text-red-400 transition-colors ml-4"
                     >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                     </button>
                  </div>
               </div>
            )}

            {/* Form Section */}
            <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-3xl p-8">
               <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Personal Information */}
                  <div>
                     <h3 className="text-xl font-semibold text-white mb-6 flex items-center">
                        <User className="w-5 h-5 mr-2" />
                        Personal Information
                     </h3>

                     <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* First Name */}
                        <div>
                           <label className="block text-white/80 text-sm font-medium mb-2">
                              First Name *
                           </label>
                           <div className="relative">
                              <input
                                 type="text"
                                 name="firstName"
                                 value={formData.firstName}
                                 onChange={handleChange}
                                 required
                                 className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent transition-all duration-300"
                                 placeholder="Enter your first name"
                              />
                           </div>
                        </div>

                        {/* Last Name */}
                        <div>
                           <label className="block text-white/80 text-sm font-medium mb-2">
                              Last Name *
                           </label>
                           <div className="relative">
                              <input
                                 type="text"
                                 name="lastName"
                                 value={formData.lastName}
                                 onChange={handleChange}
                                 required
                                 className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent transition-all duration-300"
                                 placeholder="Enter your last name"
                              />
                           </div>
                        </div>
                     </div>
                  </div>

                  {/* Student Academic Information */}
                  {isStudent && (
                     <div>
                        <h3 className="text-xl font-semibold text-white mb-6 flex items-center">
                           <BookOpen className="w-5 h-5 mr-2" />
                           Academic Information
                        </h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                           {/* Registration Number */}
                           <div>
                              <label className="block text-white/80 text-sm font-medium mb-2">
                                 Registration Number *
                              </label>
                              <div className="relative">
                                 <input
                                    type="text"
                                    name="registrationNo"
                                    value={formData.registrationNo}
                                    onChange={handleChange}
                                    required
                                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent transition-all duration-300"
                                    placeholder="Enter registration number"
                                 />
                              </div>
                           </div>

                           {/* Current Semester */}
                           <div>
                              <label className="block text-white/80 text-sm font-medium mb-2">
                                 Current Semester *
                              </label>
                              <div className="relative">
                                 <input
                                    type="text"
                                    name="currentSemester"
                                    value={formData.currentSemester}
                                    onChange={handleCurrentSemesterInputChange}
                                    required
                                    className="w-full px-4 py-3 pr-12 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent transition-all duration-300"
                                    placeholder="1-12"
                                 />
                                 <div className="absolute right-2 top-1/2 transform -translate-y-1/2 flex flex-col">
                                    <button
                                       type="button"
                                       onClick={handleCurrentSemesterIncrement}
                                       className="px-1 py-0.5 hover:bg-white/10 rounded transition-all duration-200 cursor-pointer"
                                    >
                                       <ChevronUp className="w-4 h-4 text-white/70 hover:text-white" />
                                    </button>
                                    <button
                                       type="button"
                                       onClick={handleCurrentSemesterDecrement}
                                       className="px-1 py-0.5 hover:bg-white/10 rounded transition-all duration-200 cursor-pointer"
                                    >
                                       <ChevronDown className="w-4 h-4 text-white/70 hover:text-white" />
                                    </button>
                                 </div>
                              </div>
                           </div>
                        </div>

                        {/* Course Selection */}
                        <div className="mt-6">
                           <label className="block text-white/80 text-sm font-medium mb-2">
                              Course *
                           </label>
                           <div className="relative">
                              {coursesLoading ? (
                                 <div className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white/70">
                                    Loading courses...
                                 </div>
                              ) : courses.length === 0 ? (
                                 <div className="w-full px-4 py-3 bg-yellow-500/10 border border-yellow-400/30 rounded-xl text-yellow-300 text-sm">
                                    No courses available. Please contact administrator.
                                 </div>
                              ) : (
                                 <button
                                    ref={courseButtonRef}
                                    type="button"
                                    onClick={handleCourseDropdownToggle}
                                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent transition-all text-left flex items-center justify-between cursor-pointer"
                                 >
                                    <span className={`${formData.courseId ? "text-white" : "text-white/50"} truncate pr-2`}>
                                       {getSelectedCourseName()}
                                    </span>
                                    <ChevronDown className={`w-5 h-5 text-white/50 transform transition-transform duration-200 flex-shrink-0 ${isCourseDropdownOpen ? 'rotate-180' : 'rotate-0'
                                       }`} />
                                 </button>
                              )}
                           </div>
                        </div>
                     </div>
                  )}

                  {/* Teacher Contact Information */}
                  {isTeacher && (
                     <div>
                        <h3 className="text-xl font-semibold text-white mb-6 flex items-center">
                           <Mail className="w-5 h-5 mr-2" />
                           Contact & Professional Information
                        </h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                           {/* Contact Email */}
                           <div>
                              <label className="block text-white/80 text-sm font-medium mb-2">
                                 Contact Email *
                              </label>
                              <div className="relative">
                                 <input
                                    type="email"
                                    name="contactEmail"
                                    value={formData.contactEmail}
                                    onChange={handleChange}
                                    required
                                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent transition-all duration-300"
                                    placeholder="Enter contact email"
                                 />
                                 <Mail className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-white/50 pointer-events-none" />
                              </div>
                           </div>

                           {/* Phone */}
                           <div>
                              <label className="block text-white/80 text-sm font-medium mb-2">
                                 Phone Number
                              </label>
                              <div className="relative">
                                 <input
                                    type="tel"
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent transition-all duration-300"
                                    placeholder="Enter phone number"
                                 />
                                 <Phone className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-white/50 pointer-events-none" />
                              </div>
                           </div>
                        </div>

                        {/* Department */}
                        <div className="mt-6">
                           <label className="block text-white/80 text-sm font-medium mb-2">
                              Department *
                           </label>
                           <div className="relative">
                              <input
                                 type="text"
                                 name="department"
                                 value={formData.department}
                                 onChange={handleChange}
                                 required
                                 className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent transition-all duration-300"
                                 placeholder="Enter department name"
                              />
                              <Building2 className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-white/50 pointer-events-none" />
                           </div>
                        </div>
                     </div>
                  )}

                  {/* Change Password */}
                  <div>
                     <div className="flex items-center justify-between mb-6">
                        <h3 className="text-xl font-semibold text-white flex items-center">
                           <Lock className="w-5 h-5 mr-2" />
                           Change Password
                        </h3>
                        <button
                           type="button"
                           onClick={() => {
                              setShowPasswordSection(!showPasswordSection);
                              // Reset password fields when hiding the section
                              if (showPasswordSection) {
                                 setFormData(prev => ({
                                    ...prev,
                                    oldPassword: '',
                                    newPassword: ''
                                 }));
                                 setShowOldPassword(false);
                                 setShowNewPassword(false);
                              }
                           }}
                           className="cursor-pointer text-cyan-400 hover:text-cyan-300 text-sm font-medium transition-colors"
                        >
                           {showPasswordSection ? 'Cancel' : 'Change Password'}
                        </button>
                     </div>

                     {showPasswordSection && (
                        <div className="space-y-6">
                           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                              {/* Current Password */}
                              <div>
                                 <label className="block text-white/80 text-sm font-medium mb-2">
                                    Current Password *
                                 </label>
                                 <div className="relative">
                                    <input
                                       type={showOldPassword ? "text" : "password"}
                                       name="oldPassword"
                                       value={formData.oldPassword}
                                       onChange={handleChange}
                                       required={formData.newPassword.trim() !== ''}
                                       autoComplete="off"
                                       autoCorrect="off"
                                       autoCapitalize="off"
                                       spellCheck="false"
                                       className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent transition-all duration-300 pr-12"
                                       placeholder="Enter current password"
                                    />
                                    <button
                                       type="button"
                                       onClick={() => setShowOldPassword(!showOldPassword)}
                                       className="absolute right-3 top-1/2 transform -translate-y-1/2 text-white/50 hover:text-white transition-colors"
                                    >
                                       {showOldPassword ? <EyeOff className="cursor-pointer w-5 h-5" /> : <Eye className="cursor-pointer w-5 h-5" />}
                                    </button>
                                 </div>
                              </div>

                              {/* New Password */}
                              <div>
                                 <label className="block text-white/80 text-sm font-medium mb-2">
                                    New Password *
                                 </label>
                                 <div className="relative">
                                    <input
                                       type={showNewPassword ? "text" : "password"}
                                       name="newPassword"
                                       value={formData.newPassword}
                                       onChange={handleChange}
                                       required={formData.oldPassword.trim() !== ''}
                                       autoComplete="new-password"
                                       autoCorrect="off"
                                       autoCapitalize="off"
                                       spellCheck="false"
                                       minLength="6"
                                       className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent transition-all duration-300 pr-12"
                                       placeholder="Enter new password (min. 6 characters)"
                                    />
                                    <button
                                       type="button"
                                       onClick={() => setShowNewPassword(!showNewPassword)}
                                       className="absolute right-3 top-1/2 transform -translate-y-1/2 text-white/50 hover:text-white transition-colors"
                                    >
                                       {showNewPassword ? <EyeOff className="cursor-pointer w-5 h-5" /> : <Eye className="cursor-pointer w-5 h-5" />}
                                    </button>
                                 </div>
                              </div>
                           </div>
                        </div>
                     )}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-col sm:flex-row gap-4 pt-6">
                     <button
                        type="submit"
                        disabled={loading || coursesLoading}
                        className="cursor-pointer flex-1 flex items-center justify-center space-x-2 bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-400 hover:to-purple-400 text-white font-semibold py-3 px-6 rounded-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                     >
                        {loading ? (
                           <>
                              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                              <span>Updating...</span>
                           </>
                        ) : (
                           <>
                              <Save className="w-5 h-5" />
                              <span>Update Profile</span>
                           </>
                        )}
                     </button>

                     <Link
                        to={getDashboardPath()}
                        className="flex-1 sm:flex-initial flex items-center justify-center space-x-2 bg-white/10 hover:bg-white/20 text-white font-semibold py-3 px-6 rounded-xl border border-white/20 transition-all duration-300"
                     >
                        <span>Cancel</span>
                     </Link>
                  </div>
               </form>
            </div>

            {/* Course Dropdown Portal - Outside form structure */}
            {isCourseDropdownOpen && (
               <div
                  ref={courseDropdownRef}
                  className="absolute backdrop-blur-2xl bg-white/15 border border-white/30 rounded-xl shadow-2xl max-h-60 overflow-y-auto z-[60]"
                  style={{
                     top: dropdownPosition.top,
                     left: dropdownPosition.left,
                     width: dropdownPosition.width,
                     minWidth: dropdownPosition.width
                  }}
               >
                  <div className="py-2">
                     {courses.map((course) => (
                        <div
                           key={course._id}
                           onClick={() => handleCourseSelect(course)}
                           className="cursor-pointer w-full px-4 py-3 text-left hover:bg-white/20 transition-colors border-b border-white/10 last:border-b-0"
                        >
                           <p className="text-white font-medium flex items-center justify-between">
                              <span className="truncate pr-2">{course.name} ({course.code})</span>
                              {formData.courseId === course._id && (
                                 <Check className="w-4 h-4 text-green-400 flex-shrink-0" />
                              )}
                           </p>
                        </div>
                     ))}
                  </div>
               </div>
            )}
         </div>
      </div>
   );
};

export default EditProfile;
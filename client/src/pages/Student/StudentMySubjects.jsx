import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, BookOpen, Users, GraduationCap, CheckCircle, XCircle, Info, Save, RotateCcw, Check, AlertCircle } from 'lucide-react';
import {
   getStudentSubjects,
   getAvailableSubjects,
   updateStudentSubjects
} from '../../redux/actions/subjectActions';

const StudentMySubjects = () => {
   const dispatch = useDispatch();
   const navigate = useNavigate();

   const userLogin = useSelector((state) => state.userLogin);
   const { userInfo } = userLogin;

   const studentSubjects = useSelector((state) => state.studentSubjects);
   const { loading: subjectsLoading, error: subjectsError, subjects: enrolledSubjects } = studentSubjects;

   const availableSubjects = useSelector((state) => state.availableSubjects);
   const { loading: availableLoading, error: availableError, subjects: allSubjects } = availableSubjects;

   const subjectUpdate = useSelector((state) => state.studentSubjectUpdate);
   const { loading: updateLoading, error: updateError, success: updateSuccess } = subjectUpdate;

   const [selectedSubjects, setSelectedSubjects] = useState([]);
   const [hasChanges, setHasChanges] = useState(false);
   const [message, setMessage] = useState(null);

   useEffect(() => {
      if (!userInfo || userInfo.role !== 'student') {
         navigate('/login');
      } else {
         // Fetch student's current subjects
         dispatch(getStudentSubjects());

         // Get course ID properly - handle both cases where course might be populated or just an ID
         const courseId = userInfo.profile?.course?._id || userInfo.profile?.course;
         const semester = userInfo.profile?.currentSemester;

         if (courseId && semester) {
            dispatch(getAvailableSubjects(courseId, semester));
         } else {
            console.warn('Missing course ID or semester:', { courseId, semester });
            // Try to fetch without parameters - your backend can use student's own course/semester
            dispatch(getAvailableSubjects());
         }
      }
   }, [dispatch, navigate, userInfo]);

   // Set initial selected subjects when enrolled subjects are loaded
   useEffect(() => {
      if (enrolledSubjects && enrolledSubjects.length > 0) {
         setSelectedSubjects(enrolledSubjects.map(subject => subject._id));
      }
   }, [enrolledSubjects]);

   // Handle successful update
   useEffect(() => {
      if (updateSuccess) {
         setHasChanges(false);
         setMessage({
            type: 'success',
            text: 'Your subject selection has been updated successfully!'
         });
         // Refresh the data
         dispatch(getStudentSubjects());
      }
   }, [updateSuccess, dispatch]);

   // Handle update error
   useEffect(() => {
      if (updateError) {
         setMessage({
            type: 'error',
            text: `Error updating subjects: ${updateError}`
         });
      }
   }, [updateError]);

   // Auto-hide messages after 5 seconds
   useEffect(() => {
      if (message) {
         const timer = setTimeout(() => setMessage(null), 5000);
         return () => clearTimeout(timer);
      }
   }, [message]);

   const handleSubjectToggle = (subjectId) => {
      setSelectedSubjects(prev => {
         let newSelection;
         if (prev.includes(subjectId)) {
            // Remove subject
            newSelection = prev.filter(id => id !== subjectId);
         } else {
            // Add subject (only if less than 4)
            if (prev.length < 4) {
               newSelection = [...prev, subjectId];
            } else {
               setMessage({
                  type: 'error',
                  text: 'You can only select maximum 4 subjects'
               });
               return prev;
            }
         }

         // Check if there are changes
         const originalIds = enrolledSubjects ? enrolledSubjects.map(s => s._id).sort() : [];
         const newIds = newSelection.sort();
         setHasChanges(JSON.stringify(originalIds) !== JSON.stringify(newIds));

         return newSelection;
      });
   };

   const handleSaveChanges = () => {
      if (selectedSubjects.length === 0) {
         if (!window.confirm('Are you sure you want to remove all subjects? This will affect your exam allocations.')) {
            return;
         }
      }
      dispatch(updateStudentSubjects(selectedSubjects));
   };

   const handleReset = () => {
      if (enrolledSubjects) {
         setSelectedSubjects(enrolledSubjects.map(subject => subject._id));
         setHasChanges(false);
      }
   };

   const isLoading = subjectsLoading || availableLoading;

   return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 pt-36 pb-4 px-6 font-inter">
         <div className="max-w-7xl mx-auto">
            {/* Header Section */}
            <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-3xl p-8 mb-8">
               <div className="flex flex-col md:flex-row items-start md:items-center justify-between">
                  <div className="flex items-center space-x-4 mb-6 md:mb-0">
                     <Link
                        to="/student/dashboard"
                        className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-3 hover:bg-white/15 transition-all duration-300"
                     >
                        <ArrowLeft className="w-6 h-6 text-white" />
                     </Link>
                     <div>
                        <h1 className="text-4xl md:text-5xl font-bold text-white mb-2">
                           My Subjects
                        </h1>
                        <p className="text-white/70">Select your subjects for the current semester</p>
                     </div>
                  </div>
                  <div className="w-full md:w-auto flex items-center">
                     <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl px-6 py-2 sm:py-3 w-full md:w-auto">
                        <p className="text-white/80 text-sm">Selected Subjects</p>
                        <p className="text-white font-semibold text-xl">{selectedSubjects.length}/4</p>
                     </div>
                  </div>
               </div>
            </div>

            {/* Messages */}
            {message && (
               <div className={`backdrop-blur-2xl ${message.type === 'error' ? 'bg-red-500/10 border-red-400/30' : 'bg-green-500/10 border-green-400/30'} border rounded-2xl p-6 mb-8`}>
                  <div className="flex items-center space-x-3">
                     {message.type === 'error' ?
                        <XCircle className="w-6 h-6 text-red-400" /> :
                        <CheckCircle className="w-6 h-6 text-green-400" />
                     }
                     <div>
                        <p className={`${message.type === 'error' ? 'text-red-300' : 'text-green-300'} font-semibold`}>
                           {message.type === 'error' ? 'Error' : 'Success'}
                        </p>
                        <p className={`${message.type === 'error' ? 'text-red-200' : 'text-green-200'}`}>
                           {message.text}
                        </p>
                     </div>
                  </div>
               </div>
            )}

            {/* Available Subjects Section */}
            {isLoading ? (
               <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-3xl p-8">
                  <div className="flex items-center justify-center space-x-3">
                     <div className="animate-spin w-8 h-8 border-2 border-purple-400 border-t-transparent rounded-full"></div>
                     <p className="text-white text-lg">Loading subjects...</p>
                  </div>
               </div>
            ) : (subjectsError || availableError) ? (
               <div className="backdrop-blur-2xl bg-red-500/10 border border-red-400/30 rounded-3xl p-8">
                  <div className="flex items-center space-x-3">
                     <XCircle className="w-6 h-6 text-red-400" />
                     <p className="text-red-300">{subjectsError || availableError}</p>
                  </div>
               </div>
            ) : (
               <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-3xl overflow-hidden mb-8">
                  <div className="p-6 border-b border-white/10">
                     <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                           <div className="backdrop-blur-xl bg-gradient-to-r from-purple-500/20 to-blue-500/20 border border-purple-400/30 rounded-2xl p-3">
                              <BookOpen className="w-6 h-6 text-purple-300" />
                           </div>
                           <h2 className="text-2xl font-bold text-white">Available Subjects</h2>
                        </div>
                        <div className="text-white/80 text-right">
                           <p className="text-sm text-white/60">Course & Sem</p>
                           <p className="font-semibold">
                              <span className="hidden sm:inline">{userInfo?.profile?.course?.name || 'N/A'}</span>
                              <span className="sm:hidden">{userInfo?.profile?.course?.code || 'N/A'}</span>
                              {' • Sem '}{userInfo?.profile?.currentSemester || 'N/A'}
                           </p>
                        </div>
                     </div>
                  </div>

                  {allSubjects && allSubjects.length > 0 ? (
                     <div className="p-6">
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-8">
                           {allSubjects.map((subject) => {
                              const isSelected = selectedSubjects.includes(subject._id);
                              const isDisabled = updateLoading || (!isSelected && selectedSubjects.length >= 4);

                              return (
                                 <div
                                    key={subject._id}
                                    className={`cursor-pointer backdrop-blur-xl border rounded-2xl p-6 transition-all duration-300 hover:scale-105 flex flex-col justify-between min-h-[160px] ${isSelected
                                       ? 'cursor-pointer bg-green-500/20 border-green-400/40 shadow-lg shadow-green-500/20'
                                       : isDisabled
                                          ? 'bg-white/5 border-white/10 opacity-50 !cursor-not-allowed'
                                          : 'bg-white/10 border-white/20 hover:bg-white/15 hover:border-white/30'
                                       }`}
                                    onClick={() => !isDisabled && handleSubjectToggle(subject._id)}
                                 >
                                    <div className="flex items-start justify-between mb-4">
                                       <div className="flex-1">
                                          <h3 className="text-white font-semibold text-lg mb-1">{subject.code}</h3>
                                          <p className="text-white/70 text-sm line-clamp-2">{subject.name}</p>
                                       </div>
                                       <div className={`ml-3 w-6 h-6 rounded-full border-2 flex items-center justify-center ${isSelected
                                          ? 'bg-green-500 border-green-500'
                                          : 'border-white/30'
                                          }`}>
                                          {isSelected && <Check className="w-4 h-4 text-white" />}
                                       </div>
                                    </div>

                                    <div className="flex items-center justify-between mt-auto">
                                       <div className="inline-flex items-center space-x-1 px-2 py-1 rounded-lg bg-blue-500/20 text-blue-300 text-xs">
                                          <span>Sem {subject.semester}</span>
                                       </div>
                                       {isSelected && (
                                          <div className="inline-flex items-center space-x-1 px-3 py-1 rounded-full bg-green-500/30 text-green-300 text-xs font-medium">
                                             <CheckCircle className="w-3 h-3" />
                                             <span>Selected</span>
                                          </div>
                                       )}
                                    </div>
                                 </div>
                              );
                           })}
                        </div>

                        {/* Action Buttons */}
                        <div className="flex flex-col md:flex-row items-center justify-between p-6 bg-white/5 rounded-2xl border border-white/10">
                           <div className="mb-4 md:mb-0">
                              <div className="flex items-center space-x-2 text-white/70">
                                 {selectedSubjects.length === 0 && (
                                    <>
                                       <AlertCircle className="w-4 h-4 text-yellow-400" />
                                       <span className="text-sm">Select at most 4 subject</span>
                                    </>
                                 )}
                                 {selectedSubjects.length === 4 && (
                                    <>
                                       <CheckCircle className="w-4 h-4 text-green-400" />
                                       <span className="text-sm text-green-300">Maximum subjects selected</span>
                                    </>
                                 )}
                                 {selectedSubjects.length > 0 && selectedSubjects.length < 4 && (
                                    <>
                                       <Info className="w-4 h-4 text-blue-400" />
                                       <span className="text-sm text-blue-300">
                                          You can select {4 - selectedSubjects.length} more subject(s)
                                       </span>
                                    </>
                                 )}
                              </div>
                           </div>
                           <div className="flex items-center space-x-3">
                              {hasChanges ? (
                                 <>
                                    <button
                                       onClick={handleReset}
                                       disabled={updateLoading}
                                       className="backdrop-blur-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white cursor-pointer px-6 py-3 rounded-2xl font-medium transition-all duration-300 flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                       <RotateCcw className="w-4 h-4" />
                                       <span>Reset</span>
                                    </button>
                                    <button
                                       onClick={handleSaveChanges}
                                       disabled={updateLoading || selectedSubjects.length === 0}
                                       className="backdrop-blur-xl cursor-pointer bg-gradient-to-r from-green-500/20 to-emerald-500/20 hover:from-green-500/30 hover:to-emerald-500/30 border border-green-400/30 text-green-300 px-6 py-3 rounded-2xl font-medium transition-all duration-300 flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                       {updateLoading ? (
                                          <>
                                             <div className="animate-spin w-4 h-4 border-2 border-green-300 border-t-transparent rounded-full"></div>
                                             <span>Saving...</span>
                                          </>
                                       ) : (
                                          <>
                                             <Save className="w-4 h-4" />
                                             <span>Save Changes</span>
                                          </>
                                       )}
                                    </button>
                                 </>
                              ) : (
                                 <div className="flex items-center space-x-2 text-green-300">
                                    <CheckCircle className="w-5 h-5" />
                                    <span className="font-medium">All changes saved</span>
                                 </div>
                              )}
                           </div>
                        </div>
                     </div>
                  ) : (
                     <div className="p-12 text-center">
                        <BookOpen className="w-16 h-16 text-white/30 mx-auto mb-4" />
                        <p className="text-white/70 text-lg">No subjects available</p>
                        <p className="text-white/50">No subjects found for your course and semester. Please contact your academic advisor.</p>
                     </div>
                  )}
               </div>
            )}

            {/* Currently Enrolled Subjects */}
            {/* {enrolledSubjects && enrolledSubjects.length > 0 && (
               <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-3xl overflow-hidden">
                  <div className="p-6 border-b border-white/10">
                     <div className="flex items-center space-x-3">
                        <div className="backdrop-blur-xl bg-gradient-to-r from-green-500/20 to-emerald-500/20 border border-green-400/30 rounded-2xl p-3">
                           <Users className="w-6 h-6 text-green-300" />
                        </div>
                        <h2 className="text-2xl font-bold text-white">Currently Enrolled Subjects ({enrolledSubjects.length})</h2>
                     </div>
                  </div>
                  <div className="p-6">
                     <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {enrolledSubjects.map((subject) => (
                           <div
                              key={subject._id}
                              className="backdrop-blur-xl bg-green-500/20 border border-green-400/40 rounded-2xl p-6 flex flex-col justify-between h-full"
                           >
                              <div className="text-center">
                                 <h3 className="text-green-300 font-semibold text-lg mb-2">{subject.code}</h3>
                                 <p className="text-green-200 text-sm mb-4 line-clamp-2">{subject.name}</p>
                              </div>
                              <div className="flex justify-center">
                                 <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-green-500/30 text-green-300 text-xs font-medium">
                                    <GraduationCap className="w-3 h-3" />
                                    <span>Enrolled</span>
                                 </div>
                              </div>
                           </div>
                        ))}
                     </div>
                  </div>
               </div>
            )} */}
         </div>
      </div>
   );
};

export default StudentMySubjects;
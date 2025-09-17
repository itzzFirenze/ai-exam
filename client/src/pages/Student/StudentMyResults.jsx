import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { listMyExamAttempts } from '../../redux/actions/examActions';
import { ArrowLeft, TrendingUp, Calendar, Clock, BookOpen, User, Award, FileText, Eye, CheckCircle } from 'lucide-react';

const StudentMyResults = () => {
   const dispatch = useDispatch();
   const navigate = useNavigate();

   const examAttemptListMy = useSelector((state) => state.examAttemptListMy);
   const { loading, error, attempts } = examAttemptListMy;

   const userLogin = useSelector((state) => state.userLogin);
   const { userInfo } = userLogin;

   useEffect(() => {
      if (!userInfo || userInfo.role !== 'student') {
         navigate('/login');
      } else {
         dispatch(listMyExamAttempts());
      }
   }, [dispatch, navigate, userInfo]);

   const calculateGradePercentage = (score, totalMarks) => {
      if (!totalMarks || totalMarks === 0) return 0;
      return Math.round((score / totalMarks) * 100);
   };

   const getGradeColor = (percentage) => {
      if (percentage >= 90) return 'text-green-300 bg-green-500/20 border-green-400/30';
      if (percentage >= 75) return 'text-blue-300 bg-blue-500/20 border-blue-400/30';
      if (percentage >= 60) return 'text-yellow-300 bg-yellow-500/20 border-yellow-400/30';
      return 'text-red-300 bg-red-500/20 border-red-400/30';
   };

   const getGradeLetter = (percentage) => {
      if (percentage >= 90) return 'A+';
      if (percentage >= 85) return 'A';
      if (percentage >= 80) return 'A-';
      if (percentage >= 75) return 'B+';
      if (percentage >= 70) return 'B';
      if (percentage >= 65) return 'B-';
      if (percentage >= 60) return 'C+';
      if (percentage >= 55) return 'C';
      if (percentage >= 50) return 'C-';
      return 'F';
   };

   if (loading) {
      return (
         <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 pt-36 pb-8 px-3 sm:px-6 font-inter">
            <div className="max-w-7xl mx-auto">
               <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-2xl sm:rounded-3xl p-6 sm:p-8">
                  <div className="flex items-center justify-center space-x-3">
                     <div className="animate-spin w-6 h-6 sm:w-8 sm:h-8 border-2 border-purple-400 border-t-transparent rounded-full"></div>
                     <p className="text-white text-base sm:text-lg">Loading your results...</p>
                  </div>
               </div>
            </div>
         </div>
      );
   }

   return (
      <div className="select-none min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 pt-36 pb-8 px-3 sm:px-6 font-inter">
         <div className="max-w-7xl mx-auto">
            {/* Header Section */}
            <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-2xl sm:rounded-3xl p-4 sm:p-8 mb-6 sm:mb-8">
               <div className="flex flex-col md:flex-row items-start md:items-center justify-between">
                  <div className="flex items-center space-x-3 sm:space-x-4 mb-4 sm:mb-0">
                     <Link
                        to="/student/dashboard"
                        className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-2 sm:p-3 hover:bg-white/15 transition-all duration-300"
                     >
                        <ArrowLeft className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                     </Link>
                     <div>
                        <h1 className="text-2xl sm:text-4xl md:text-5xl font-bold text-white mb-1 sm:mb-2">
                           My Exam Results
                        </h1>
                        <p className="text-white/70 text-sm sm:text-base">Review your examination performance and grades</p>
                     </div>
                  </div>
                  <div className="w-full sm:w-auto mt-4 md:mt-0 flex items-center space-x-4">
                     <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl px-4 sm:px-6 py-2 sm:py-3 w-full">
                        <p className="text-white/80 text-xs sm:text-sm">Total Attempts</p>
                        <p className="text-white font-semibold text-lg sm:text-xl">{attempts?.length || 0}</p>
                     </div>
                  </div>
               </div>
            </div>

            {/* Error Message */}
            {error && (
               <div className="backdrop-blur-2xl bg-red-500/10 border border-red-400/30 rounded-2xl p-4 sm:p-6 mb-6 sm:mb-8">
                  <div className="flex items-center space-x-3">
                     <div className="backdrop-blur-xl bg-red-500/20 border border-red-400/30 rounded-2xl p-2 sm:p-3">
                        <FileText className="w-5 h-5 sm:w-6 sm:h-6 text-red-300" />
                     </div>
                     <div>
                        <p className="text-red-300 font-semibold text-sm sm:text-base">Error Loading Results</p>
                        <p className="text-red-200 text-sm sm:text-base">{error}</p>
                     </div>
                  </div>
               </div>
            )}

            {/* Results Section */}
            {!loading && !error && (
               <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-2xl sm:rounded-3xl overflow-hidden">
                  <div className="p-4 sm:p-6 border-b border-white/10">
                     <div className="flex items-center space-x-3">
                        <div className="backdrop-blur-xl bg-gradient-to-r from-purple-500/20 to-blue-500/20 border border-purple-400/30 rounded-2xl p-2 sm:p-3">
                           <TrendingUp className="w-5 h-5 sm:w-6 sm:h-6 text-purple-300" />
                        </div>
                        <h2 className="text-lg sm:text-2xl font-bold text-white">Examination History</h2>
                     </div>
                  </div>

                  {(!attempts || attempts.length === 0) ? (
                     <div className="p-8 sm:p-12 text-center">
                        <div className="backdrop-blur-xl bg-blue-500/20 border border-blue-400/30 rounded-2xl sm:rounded-3xl p-6 sm:p-8 inline-block mb-4 sm:mb-6">
                           <Award className="w-12 h-12 sm:w-16 sm:h-16 text-blue-300 mx-auto" />
                        </div>
                        <h3 className="text-xl sm:text-2xl font-bold text-white mb-3 sm:mb-4">No Exam Results Yet</h3>
                        <p className="text-white/70 text-base sm:text-lg mb-4 sm:mb-6">
                           You haven't attempted any exams yet. Once you complete an exam, your results will appear here.
                        </p>
                        <Link
                           to="/student/dashboard/my-exams"
                           className="backdrop-blur-xl bg-gradient-to-r from-purple-500/20 to-blue-500/20 hover:from-purple-500/30 hover:to-blue-500/30 border border-purple-400/30 text-purple-300 px-6 sm:px-8 py-3 sm:py-4 rounded-xl sm:rounded-2xl font-semibold transition-all duration-300 inline-flex items-center space-x-2 sm:space-x-3"
                        >
                           <BookOpen className="w-4 h-4 sm:w-5 sm:h-5" />
                           <span className="text-sm sm:text-base">View Available Exams</span>
                        </Link>
                     </div>
                  ) : (
                     <>
                        {/* Mobile Block View */}
                        <div className="block lg:hidden p-4 sm:p-6">
                           <div className="space-y-4 sm:space-y-6">
                              {attempts.map((attempt) => {
                                 const percentage = calculateGradePercentage(attempt.totalScore, attempt.exam?.totalMarks);
                                 const gradeColor = getGradeColor(percentage);
                                 const gradeLetter = getGradeLetter(percentage);
                                 const duration = attempt.startTime && attempt.endTime
                                    ? Math.round((new Date(attempt.endTime) - new Date(attempt.startTime)) / (1000 * 60))
                                    : null;

                                 return (
                                    <div
                                       key={attempt._id}
                                       className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-4 sm:p-6 hover:bg-white/15 transition-all duration-300"
                                    >
                                       <div className="flex flex-col space-y-4">
                                          {/* Exam Title and Grade */}
                                          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-2 sm:space-y-0">
                                             <div className="flex items-center space-x-3">
                                                <div className="backdrop-blur-xl bg-blue-500/20 border border-blue-400/30 rounded-xl p-2">
                                                   <FileText className="w-5 h-5 text-blue-300" />
                                                </div>
                                                <h3 className="text-white font-semibold text-lg">
                                                   {attempt.exam?.title || 'N/A'}
                                                </h3>
                                             </div>
                                             <div className={`inline-flex items-center space-x-1 px-3 py-1 rounded-full border text-sm font-semibold ${gradeColor} self-start sm:self-auto`}>
                                                <Award className="w-3 h-3" />
                                                <span>{gradeLetter}</span>
                                                <span>({percentage}%)</span>
                                             </div>
                                          </div>

                                          {/* Score */}
                                          <div className="flex sm:items-center items-start space-x-2">
                                             <CheckCircle className="w-4 h-4 text-green-400 flex-shrink-0" />
                                             <div>
                                                <p className="text-white text-start text-sm font-medium">
                                                   Score: {attempt.totalScore} / {attempt.exam?.totalMarks || 'N/A'}
                                                </p>
                                                <div className="flex sm:justify-start">
                                                   <p className="text-white/60 text-xs">Total Marks</p>
                                                </div>
                                             </div>
                                          </div>

                                          {/* Subject and Instructor */}
                                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                             <div className="flex sm:items-center items-start space-x-2">
                                                <BookOpen className="w-4 h-4 text-indigo-400 flex-shrink-0" />
                                                <div>
                                                   {attempt.exam?.subject ? (
                                                      <>
                                                         <p className="text-white text-start text-sm font-medium">{attempt.exam.subject.name}</p>
                                                         <div className="flex sm:justify-start">
                                                            <p className="text-white/60 text-xs">Subject</p>
                                                         </div>
                                                      </>
                                                   ) : (
                                                      <p className="text-white/60 text-sm">Subject N/A</p>
                                                   )}
                                                </div>
                                             </div>

                                             <div className="flex sm:items-center items-start space-x-2">
                                                <User className="w-4 h-4 text-green-400 flex-shrink-0" />
                                                <div>
                                                   {attempt.teacher ? (
                                                      <>
                                                         <p className="text-white text-start text-sm font-medium">
                                                            {attempt.teacher.firstName} {attempt.teacher.lastName}
                                                         </p>
                                                         <div className="flex sm:justify-start">
                                                            <p className="text-white/60 text-xs">Instructor</p>
                                                         </div>
                                                      </>
                                                   ) : (
                                                      <p className="text-white/60 text-sm">Instructor N/A</p>
                                                   )}
                                                </div>
                                             </div>
                                          </div>

                                          {/* Date and Duration */}
                                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                             <div className="flex sm:items-center items-start space-x-2">
                                                <Calendar className="w-4 h-4 text-purple-400 flex-shrink-0" />
                                                <div>
                                                   <p className="text-white text-start text-sm font-medium">
                                                      {new Date(attempt.endTime).toLocaleDateString()}
                                                   </p>
                                                   <div className="flex sm:justify-start">
                                                      <p className="text-white/60 text-xs">Exam Date</p>
                                                   </div>
                                                </div>
                                             </div>

                                             {duration !== null && duration !== undefined && (
                                                <div className="flex sm:items-center items-start space-x-2">
                                                   <Clock className="w-4 h-4 text-yellow-400 flex-shrink-0" />
                                                   <div>
                                                      <p className="text-white text-start text-sm font-medium">
                                                         {duration < 1 ? "< 1 min" : `${Math.round(duration)} min`}
                                                      </p>
                                                      <div className="flex sm:justify-start">
                                                         <p className="text-white/60 text-xs">Duration</p>
                                                      </div>
                                                   </div>
                                                </div>
                                             )}
                                          </div>

                                          {/* Action Button */}
                                          <div className="flex justify-center pt-2">
                                             <Link
                                                to={`/student/dashboard/exam-results/${attempt._id}`}
                                                className="backdrop-blur-xl bg-blue-500/20 hover:bg-blue-500/30 border border-blue-400/30 text-blue-300 px-6 py-2.5 rounded-xl font-medium transition-all duration-300 inline-flex items-center space-x-2 w-full sm:w-44 justify-center"
                                             >
                                                <Eye className="w-4 h-4" />
                                                <span>View Details</span>
                                             </Link>
                                          </div>
                                       </div>
                                    </div>
                                 );
                              })}
                           </div>
                        </div>

                        {/* Desktop Table View */}
                        <div className="hidden lg:block overflow-x-auto">
                           <table className="w-full">
                              <thead className="bg-white/10 border-b border-white/20">
                                 <tr>
                                    <th className="text-left p-6 text-white font-semibold">Exam Details</th>
                                    <th className="text-center p-6 text-white font-semibold">Subject</th>
                                    <th className="text-center p-6 text-white font-semibold">Instructor</th>
                                    <th className="text-center p-6 text-white font-semibold">Score & Grade</th>
                                    <th className="text-center p-6 text-white font-semibold">Date & Duration</th>
                                    <th className="text-center p-6 text-white font-semibold">Actions</th>
                                 </tr>
                              </thead>
                              <tbody>
                                 {attempts.map((attempt, index) => {
                                    const percentage = calculateGradePercentage(attempt.totalScore, attempt.exam?.totalMarks);
                                    const gradeColor = getGradeColor(percentage);
                                    const gradeLetter = getGradeLetter(percentage);
                                    const duration = attempt.startTime && attempt.endTime
                                       ? Math.round((new Date(attempt.endTime) - new Date(attempt.startTime)) / (1000 * 60))
                                       : null;

                                    return (
                                       <tr
                                          key={attempt._id}
                                          className={`border-b border-white/10 hover:bg-white/5 transition-colors ${index % 2 === 0 ? 'bg-white/2' : ''
                                             }`}
                                       >
                                          <td className="p-6">
                                             <div className="flex items-center space-x-3">
                                                <div className="backdrop-blur-xl bg-blue-500/20 border border-blue-400/30 rounded-xl p-2">
                                                   <FileText className="w-5 h-5 text-blue-300" />
                                                </div>
                                                <div>
                                                   <h3 className="text-white font-semibold text-lg">
                                                      {attempt.exam?.title || 'N/A'}
                                                   </h3>
                                                </div>
                                             </div>
                                          </td>
                                          <td className="p-6 text-center">
                                             {attempt.exam?.subject ? (
                                                <div className="inline-flex items-center space-x-2 px-3 py-2 rounded-full border bg-indigo-500/20 text-indigo-300 border-indigo-400/30">
                                                   <BookOpen className="w-4 h-4" />
                                                   <span className="font-medium">{attempt.exam.subject.name}</span>
                                                </div>
                                             ) : (
                                                <span className="text-white/50">N/A</span>
                                             )}
                                          </td>
                                          <td className="p-6 text-center">
                                             {attempt.teacher ? (
                                                <div className="inline-flex items-center space-x-2 px-3 py-2 rounded-full border bg-green-500/20 text-green-300 border-green-400/30">
                                                   <User className="w-4 h-4" />
                                                   <span className="font-medium">
                                                      {attempt.teacher.firstName} {attempt.teacher.lastName}
                                                   </span>
                                                </div>
                                             ) : (
                                                <span className="text-white/50">N/A</span>
                                             )}
                                          </td>
                                          <td className="p-6 text-center">
                                             <div className="flex flex-col items-center space-y-2">
                                                <div className="flex items-center space-x-2">
                                                   <span className="text-white font-bold text-lg">
                                                      {attempt.totalScore}
                                                   </span>
                                                   <span className="text-white/60">
                                                      / {attempt.exam?.totalMarks || 'N/A'}
                                                   </span>
                                                </div>
                                                <div className={`inline-flex items-center space-x-1 px-3 py-1 rounded-full border text-sm font-semibold ${gradeColor}`}>
                                                   <Award className="w-3 h-3" />
                                                   <span>{gradeLetter}</span>
                                                   <span>({percentage}%)</span>
                                                </div>
                                             </div>
                                          </td>
                                          <td className="p-6 text-center">
                                             <div className="flex flex-col items-center space-y-2">
                                                <div className="inline-flex items-center space-x-2 px-3 py-2 rounded-full border bg-purple-500/20 text-purple-300 border-purple-400/30">
                                                   <Calendar className="w-4 h-4" />
                                                   <span className="text-sm font-medium">
                                                      {new Date(attempt.endTime).toLocaleDateString()}
                                                   </span>
                                                </div>
                                                {duration !== null && duration !== undefined && (
                                                   <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full border bg-yellow-500/20 text-yellow-300 border-yellow-400/30">
                                                      <Clock className="w-3 h-3" />
                                                      <span className="text-xs font-medium">
                                                         {duration < 1 ? "< 1 min" : `${Math.round(duration)} min`}
                                                      </span>
                                                   </div>
                                                )}
                                             </div>
                                          </td>
                                          <td className="p-6 text-center">
                                             <Link
                                                to={`/student/dashboard/exam-results/${attempt._id}`}
                                                className="backdrop-blur-xl bg-blue-500/20 hover:bg-blue-500/30 border border-blue-400/30 text-blue-300 px-4 py-2 rounded-xl font-medium transition-all duration-300 inline-flex items-center space-x-2"
                                             >
                                                <Eye className="w-4 h-4" />
                                                <span>View Details</span>
                                             </Link>
                                          </td>
                                       </tr>
                                    );
                                 })}
                              </tbody>
                           </table>
                        </div>
                     </>
                  )}
               </div>
            )}
         </div>
      </div>
   );
};

export default StudentMyResults;
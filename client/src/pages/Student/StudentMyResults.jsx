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
         <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 py-36 px-6 font-inter">
            <div className="max-w-7xl mx-auto">
               <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-3xl p-8">
                  <div className="flex items-center justify-center space-x-3">
                     <div className="animate-spin w-8 h-8 border-2 border-purple-400 border-t-transparent rounded-full"></div>
                     <p className="text-white text-lg">Loading your results...</p>
                  </div>
               </div>
            </div>
         </div>
      );
   }

   return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 py-36 px-6 font-inter">
         <div className="max-w-7xl mx-auto">
            {/* Header Section */}
            <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-3xl p-8 mb-8">
               <div className="flex flex-col md:flex-row items-start md:items-center justify-between">
                  <div className="flex items-center space-x-4">
                     <Link
                        to="/student/dashboard"
                        className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-3 hover:bg-white/15 transition-all duration-300"
                     >
                        <ArrowLeft className="w-6 h-6 text-white" />
                     </Link>
                     <div>
                        <h1 className="text-4xl md:text-5xl font-bold text-white mb-2">
                           My Exam Results
                        </h1>
                        <p className="text-white/70">Review your examination performance and grades</p>
                     </div>
                  </div>
                  <div className="mt-6 md:mt-0 flex items-center space-x-4">
                     <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl px-6 py-3">
                        <p className="text-white/80 text-sm">Total Attempts</p>
                        <p className="text-white font-semibold text-xl">{attempts?.length || 0}</p>
                     </div>
                  </div>
               </div>
            </div>

            {/* Error Message */}
            {error && (
               <div className="backdrop-blur-2xl bg-red-500/10 border border-red-400/30 rounded-2xl p-6 mb-8">
                  <div className="flex items-center space-x-3">
                     <div className="backdrop-blur-xl bg-red-500/20 border border-red-400/30 rounded-2xl p-3">
                        <FileText className="w-6 h-6 text-red-300" />
                     </div>
                     <div>
                        <p className="text-red-300 font-semibold">Error Loading Results</p>
                        <p className="text-red-200">{error}</p>
                     </div>
                  </div>
               </div>
            )}

            {/* Results Section */}
            {!loading && !error && (
               <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-3xl overflow-hidden">
                  <div className="p-6 border-b border-white/10">
                     <div className="flex items-center space-x-3">
                        <div className="backdrop-blur-xl bg-gradient-to-r from-purple-500/20 to-blue-500/20 border border-purple-400/30 rounded-2xl p-3">
                           <TrendingUp className="w-6 h-6 text-purple-300" />
                        </div>
                        <h2 className="text-2xl font-bold text-white">Examination History</h2>
                     </div>
                  </div>

                  {(!attempts || attempts.length === 0) ? (
                     <div className="p-12 text-center">
                        <div className="backdrop-blur-xl bg-blue-500/20 border border-blue-400/30 rounded-3xl p-8 inline-block mb-6">
                           <Award className="w-16 h-16 text-blue-300 mx-auto" />
                        </div>
                        <h3 className="text-2xl font-bold text-white mb-4">No Exam Results Yet</h3>
                        <p className="text-white/70 text-lg mb-6">
                           You haven't attempted any exams yet. Once you complete an exam, your results will appear here.
                        </p>
                        <Link
                           to="/student/dashboard/my-exams"
                           className="backdrop-blur-xl bg-gradient-to-r from-purple-500/20 to-blue-500/20 hover:from-purple-500/30 hover:to-blue-500/30 border border-purple-400/30 text-purple-300 px-8 py-4 rounded-2xl font-semibold transition-all duration-300 inline-flex items-center space-x-3"
                        >
                           <BookOpen className="w-5 h-5" />
                           <span>View Available Exams</span>
                        </Link>
                     </div>
                  ) : (
                     <div className="overflow-x-auto">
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
                  )}
               </div>
            )}
         </div>
      </div>
   );
};

export default StudentMyResults;
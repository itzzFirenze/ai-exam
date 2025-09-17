import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { ArrowLeft, FileText, Clock, Calendar, Play, BarChart3, CheckCircle, AlertCircle, BookOpen, Users, XCircle } from 'lucide-react';
import Message from '../../components/Message';
import Loader from '../../components/Loader';
import { listAllocatedExams, listMyExamAttempts } from '../../redux/actions/examActions';

const StudentMyExams = () => {
   const dispatch = useDispatch();

   const allocatedExamsList = useSelector((state) => state.allocatedExamsList);
   const { loading, error, exams } = allocatedExamsList;

   const examAttemptListMy = useSelector((state) => state.examAttemptListMy);
   const { attempts } = examAttemptListMy;

   useEffect(() => {
      dispatch(listAllocatedExams());
      dispatch(listMyExamAttempts()); // Load attempts to check which exams have been attempted
   }, [dispatch]);

   // Helper function to find attempt for a specific exam
   const findAttemptForExam = (examId) => {
      return attempts?.find(attempt => attempt.exam?._id === examId);
   };

   // Helper function to get exam status
   const getExamStatus = (exam, examAttempt) => {
      const now = new Date();
      const scheduledDate = new Date(exam.scheduledDate);
      const examEndTime = new Date(scheduledDate.getTime() + (exam.durationMinutes * 60 * 1000));

      // If user has attempted the exam, it's completed
      if (examAttempt) return 'completed';

      // If current time is before scheduled date, it's upcoming
      if (now < scheduledDate) return 'upcoming';

      // If current time is after exam end time (scheduled date + duration), it's expired
      if (now > examEndTime) return 'expired';

      // If current time is between scheduled date and end time, it's available
      return 'available';
   };

   // Helper function to get status badge
   const getStatusBadge = (status) => {
      switch (status) {
         case 'completed':
            return (
               <div className="inline-flex items-center space-x-1 px-2 sm:px-3 py-1 rounded-full bg-green-500/30 text-green-300 text-xs font-medium">
                  <CheckCircle className="w-3 h-3" />
                  <span>Completed</span>
               </div>
            );
         case 'upcoming':
            return (
               <div className="inline-flex items-center space-x-1 px-2 sm:px-3 py-1 rounded-full bg-blue-500/30 text-blue-300 text-xs font-medium">
                  <Clock className="w-3 h-3" />
                  <span>Upcoming</span>
               </div>
            );
         case 'available':
            return (
               <div className="inline-flex items-center space-x-1 px-2 sm:px-3 py-1 rounded-full bg-yellow-500/30 text-yellow-300 text-xs font-medium">
                  <AlertCircle className="w-3 h-3" />
                  <span>Available</span>
               </div>
            );
         case 'expired':
            return (
               <div className="inline-flex items-center space-x-1 px-2 sm:px-3 py-1 rounded-full bg-red-500/30 text-red-300 text-xs font-medium">
                  <XCircle className="w-3 h-3" />
                  <span>Expired</span>
               </div>
            );
         default:
            return null;
      }
   };

   const completedCount = exams?.filter(exam => findAttemptForExam(exam._id)).length || 0;
   const upcomingCount = exams?.filter(exam => {
      const examAttempt = findAttemptForExam(exam._id);
      return getExamStatus(exam, examAttempt) === 'upcoming';
   }).length || 0;
   const availableCount = exams?.filter(exam => {
      const examAttempt = findAttemptForExam(exam._id);
      return getExamStatus(exam, examAttempt) === 'available';
   }).length || 0;
   const expiredCount = exams?.filter(exam => {
      const examAttempt = findAttemptForExam(exam._id);
      return getExamStatus(exam, examAttempt) === 'expired';
   }).length || 0;

   return (
      <div className="select-none min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 pt-36 pb-8 px-3 sm:px-6 font-inter">
         <div className="max-w-7xl mx-auto">
            {/* Header Section */}
            <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-3xl p-4 sm:p-8 mb-6 sm:mb-8">
               <div className="flex flex-col md:flex-row items-start md:items-center justify-between">
                  <div className="flex items-center space-x-3 sm:space-x-4 mb-4 sm:mb-0">
                     <Link
                        to="/student/dashboard"
                        className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-2 sm:p-3 hover:bg-white/15 transition-all duration-300"
                     >
                        <ArrowLeft className="w-6 h-6 text-white" />
                     </Link>
                     <div>
                        <h1 className="text-2xl sm:text-4xl md:text-5xl font-bold text-white mb-1 sm:mb-2">
                           My Allocated Exams
                        </h1>
                        <p className="text-white/70 text-sm sm:text-base">View and manage your examination schedule</p>
                     </div>
                  </div>
                  <div className="w-full md:w-auto mt-4 md:mt-0 flex flex-col space-y-3 sm:space-y-4 md:flex-row md:items-center md:space-y-0 md:space-x-4">
                     <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl px-4 sm:px-6 py-2 sm:py-3">
                        <p className="text-white/80 text-xs sm:text-sm">Total Exams</p>
                        <p className="text-white font-semibold text-lg sm:text-xl">{exams ? exams.length : 0}</p>
                     </div>
                     <div className="hidden md:flex gap-2">
                        <div className="backdrop-blur-xl bg-green-500/20 border border-green-400/30 rounded-2xl px-3 sm:px-4 py-2 w-24">
                           <p className="text-green-300 text-xs">Completed</p>
                           <p className="text-green-300 font-semibold text-sm sm:text-base">{completedCount}</p>
                        </div>
                        <div className="backdrop-blur-xl bg-yellow-500/20 border border-yellow-400/30 rounded-2xl px-3 sm:px-4 py-2 w-24">
                           <p className="text-yellow-300 text-xs">Available</p>
                           <p className="text-yellow-300 font-semibold text-sm sm:text-base">{availableCount}</p>
                        </div>
                        <div className="backdrop-blur-xl bg-blue-500/20 border border-blue-400/30 rounded-2xl px-3 sm:px-4 py-2 w-24">
                           <p className="text-blue-300 text-xs">Upcoming</p>
                           <p className="text-blue-300 font-semibold text-sm sm:text-base">{upcomingCount}</p>
                        </div>
                        <div className="backdrop-blur-xl bg-red-500/20 border border-red-400/30 rounded-2xl px-3 sm:px-4 py-2 w-24">
                           <p className="text-red-300 text-xs">Expired</p>
                           <p className="text-red-300 font-semibold text-sm sm:text-base">{expiredCount}</p>
                        </div>
                     </div>
                  </div>
               </div>
            </div>

            {/* Stats Cards - mobile only */}
            <div className="md:hidden grid grid-cols-2 gap-2 mb-6">
               <div className="backdrop-blur-xl bg-green-500/20 border border-green-400/30 rounded-xl px-3 py-2">
                  <p className="text-green-300 text-xs">Completed</p>
                  <p className="text-green-300 font-semibold text-sm">{completedCount}</p>
               </div>
               <div className="backdrop-blur-xl bg-yellow-500/20 border border-yellow-400/30 rounded-xl px-3 py-2">
                  <p className="text-yellow-300 text-xs">Available</p>
                  <p className="text-yellow-300 font-semibold text-sm">{availableCount}</p>
               </div>
               <div className="backdrop-blur-xl bg-blue-500/20 border border-blue-400/30 rounded-xl px-3 py-2">
                  <p className="text-blue-300 text-xs">Upcoming</p>
                  <p className="text-blue-300 font-semibold text-sm">{upcomingCount}</p>
               </div>
               <div className="backdrop-blur-xl bg-red-500/20 border border-red-400/30 rounded-xl px-3 py-2">
                  <p className="text-red-300 text-xs">Expired</p>
                  <p className="text-red-300 font-semibold text-sm">{expiredCount}</p>
               </div>
            </div>

            {/* Loading State */}
            {loading && (
               <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-2xl sm:rounded-3xl p-6 sm:p-8">
                  <div className="flex items-center justify-center space-x-3">
                     <div className="animate-spin w-6 h-6 sm:w-8 sm:h-8 border-2 border-purple-400 border-t-transparent rounded-full"></div>
                     <p className="text-white text-base sm:text-lg">Loading exams...</p>
                  </div>
               </div>
            )}

            {/* Error State */}
            {error && (
               <div className="backdrop-blur-2xl bg-red-500/10 border border-red-400/30 rounded-2xl sm:rounded-3xl p-6 sm:p-8">
                  <div className="flex items-center space-x-3">
                     <AlertCircle className="w-5 h-5 sm:w-6 sm:h-6 text-red-400" />
                     <div>
                        <p className="text-red-300 font-semibold text-sm sm:text-base">Error</p>
                        <p className="text-red-200 text-sm sm:text-base">{error}</p>
                     </div>
                  </div>
               </div>
            )}

            {/* No Exams State */}
            {!loading && !error && exams && exams.length === 0 && (
               <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-2xl sm:rounded-3xl p-8 sm:p-12">
                  <div className="text-center">
                     <FileText className="w-12 h-12 sm:w-16 sm:h-16 text-white/30 mx-auto mb-4 sm:mb-6" />
                     <h3 className="text-xl sm:text-2xl font-bold text-white mb-3 sm:mb-4">No Exams Allocated</h3>
                     <p className="text-white/70 text-base sm:text-lg mb-2">No exams are currently allocated to you.</p>
                     <p className="text-white/50 text-sm sm:text-base">Check back later or contact your instructor if you believe this is an error.</p>
                  </div>
               </div>
            )}

            {/* Exams List */}
            {!loading && !error && exams && exams.length > 0 && (
               <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-3xl overflow-hidden">
                  <div className="p-4 sm:p-6 border-b border-white/10">
                     <div className="flex items-center space-x-3">
                        <div className="backdrop-blur-xl bg-gradient-to-r from-purple-500/20 to-blue-500/20 border border-purple-400/30 rounded-2xl p-2 sm:p-3">
                           <FileText className="w-5 h-5 sm:w-6 sm:h-6 text-purple-300" />
                        </div>
                        <h2 className="text-lg sm:text-2xl font-bold text-white">Your Examinations ({exams.length})</h2>
                     </div>
                  </div>

                  <div className="p-4 sm:p-6">
                     <div className="space-y-4 sm:space-y-6">
                        {exams.map((exam) => {
                           const scheduledDate = new Date(exam.scheduledDate);
                           const examAttempt = findAttemptForExam(exam._id);
                           const status = getExamStatus(exam, examAttempt);
                           const examEndTime = new Date(scheduledDate.getTime() + (exam.durationMinutes * 60 * 1000));

                           return (
                              <div
                                 key={exam._id}
                                 className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-4 sm:p-6 hover:bg-white/15 transition-all duration-300"
                              >
                                 <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between space-y-4 lg:space-y-0">
                                    {/* Exam Info */}
                                    <div className="flex-1 space-y-3 lg:pr-4 w-full">
                                       <div className="flex flex-col space-y-2 sm:flex-row sm:items-center sm:space-y-0 ">
                                          <h3 className="text-white font-semibold text-lg sm:text-xl">{exam.title}</h3>
                                          <div className="self-start sm:self-auto sm:ml-4">
                                             {getStatusBadge(status)}
                                          </div>
                                       </div>

                                       <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                                          {/* Subject */}
                                          <div className="flex items-start sm:items-center space-x-2">
                                             <BookOpen className="w-4 h-4 text-blue-400 flex-shrink-0" />
                                             <div className="min-w-0">
                                                {exam.subject ? (
                                                   <>
                                                      <p className="text-white text-sm font-medium">{exam.subject.name}</p>
                                                      <div className="flex sm:justify-center">
                                                         <p className="text-white/60 text-xs">({exam.subject.code})</p>
                                                      </div>
                                                   </>
                                                ) : (
                                                   <p className="text-white/60 text-sm">Subject N/A</p>
                                                )}
                                             </div>
                                          </div>

                                          {/* Questions */}
                                          <div className="flex items-start sm:items-center space-x-2">
                                             <Users className="w-4 h-4 text-green-400 flex-shrink-0" />
                                             <div>
                                                <p className="text-white text-sm font-medium">
                                                   {exam.questionSet ? exam.questionSet.totalQuestions : 'N/A'} Questions
                                                </p>
                                                <div className="flex sm:justify-center">
                                                   <p className="text-white/60 text-xs">Total</p>
                                                </div>
                                             </div>
                                          </div>

                                          {/* Duration */}
                                          <div className="flex items-start sm:items-center space-x-2">
                                             <Clock className="w-4 h-4 text-yellow-400 flex-shrink-0" />
                                             <div>
                                                <p className="text-white text-sm font-medium">{exam.durationMinutes} min</p>
                                                <div className="flex sm:justify-center">
                                                   <p className="text-white/60 text-xs">Duration</p>
                                                </div>
                                             </div>
                                          </div>

                                          {/* Scheduled Date */}
                                          <div className="flex items-start sm:items-center space-x-2">
                                             <Calendar className="w-4 h-4 text-purple-400 flex-shrink-0" />
                                             <div className="min-w-0">
                                                <p className="text-white text-sm font-medium truncate">{scheduledDate.toLocaleDateString()}</p>
                                                <div className="flex sm:justify-center">
                                                   <p className="text-white/60 text-xs truncate">{scheduledDate.toLocaleTimeString()}</p>
                                                </div>
                                             </div>
                                          </div>
                                       </div>

                                       {/* Show end time for expired exams */}
                                       {status === 'expired' && (
                                          <div className="mt-2 p-3 backdrop-blur-xl bg-red-500/10 border border-red-400/30 rounded-xl">
                                             <p className="text-red-300 text-sm">
                                                <strong>Exam period ended:</strong> {examEndTime.toLocaleDateString()} at {examEndTime.toLocaleTimeString()}
                                             </p>
                                          </div>
                                       )}
                                    </div>

                                    {/* Actions */}
                                    <div className="flex items-center justify-center w-full lg:w-auto lg:flex-shrink-0">
                                       {status === 'available' && !examAttempt && (
                                          <Link
                                             to={`/student/dashboard/take-exam/${exam._id}`}
                                             className="backdrop-blur-xl bg-gradient-to-r from-green-500/20 to-emerald-500/20 hover:from-green-500/30 hover:to-emerald-500/30 border border-green-400/30 text-green-300 px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl sm:rounded-2xl font-medium transition-all duration-300 flex items-center space-x-2 w-full sm:w-44 justify-center text-sm sm:text-base"
                                          >
                                             <Play className="w-4 h-4" />
                                             <span>Take Exam</span>
                                          </Link>
                                       )}
                                       {examAttempt && (
                                          <Link
                                             to={`/student/dashboard/exam-results/${examAttempt._id}`}
                                             className="backdrop-blur-xl bg-gradient-to-r from-blue-500/20 to-cyan-500/20 hover:from-blue-500/30 hover:to-cyan-500/30 border border-blue-400/30 text-blue-300 px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl sm:rounded-2xl font-medium transition-all duration-300 flex items-center space-x-2 w-full sm:w-44 justify-center text-sm sm:text-base"
                                          >
                                             <BarChart3 className="w-4 h-4" />
                                             <span>View Results</span>
                                          </Link>
                                       )}
                                       {status === 'upcoming' && (
                                          <div className="backdrop-blur-xl bg-white/10 border border-white/20 text-white/60 px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl sm:rounded-2xl font-medium flex items-center space-x-2 cursor-not-allowed w-full sm:w-44 justify-center text-sm sm:text-base">
                                             <Clock className="w-4 h-4" />
                                             <span className="hidden xs:inline">Not Available Yet</span>
                                             <span className="xs:hidden">Upcoming</span>
                                          </div>
                                       )}
                                       {status === 'expired' && !examAttempt && (
                                          <div className="backdrop-blur-xl bg-red-500/10 border border-red-400/30 text-red-300 px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl sm:rounded-2xl font-medium flex items-center space-x-2 cursor-not-allowed w-full sm:w-44 justify-center text-sm sm:text-base">
                                             <XCircle className="w-4 h-4" />
                                             <span>Exam Expired</span>
                                          </div>
                                       )}
                                    </div>
                                 </div>
                              </div>
                           );
                        })}
                     </div>
                  </div>
               </div>
            )}

         </div>
      </div>
   );
};

export default StudentMyExams;
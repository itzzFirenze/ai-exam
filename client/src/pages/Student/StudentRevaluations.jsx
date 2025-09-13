import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { getAllMyRevaluations } from '../../redux/actions/revaluationActions';
import { ArrowLeft, FileText, BookOpen, User, Calendar, Clock, CheckCircle, XCircle, AlertTriangle, RotateCcw, Search, Filter, Eye, MessageSquare, Award, ChevronDown } from 'lucide-react';

const StudentRevaluations = () => {
   const dispatch = useDispatch();
   const navigate = useNavigate();

   // Local state for filtering and search
   const [searchTerm, setSearchTerm] = useState('');
   const [statusFilter, setStatusFilter] = useState('all');
   const [sortBy, setSortBy] = useState('newest');
   const [isStatusDropdownOpen, setIsStatusDropdownOpen] = useState(false);
   const [isSortDropdownOpen, setIsSortDropdownOpen] = useState(false);

   const myRevaluations = useSelector((state) => state.myRevaluations);
   const { loading, error, revaluations } = myRevaluations;

   const userLogin = useSelector((state) => state.userLogin);
   const { userInfo } = userLogin;

   useEffect(() => {
      if (!userInfo || userInfo.role !== 'student') {
         navigate('/login');
      } else {
         dispatch(getAllMyRevaluations());
      }
   }, [dispatch, navigate, userInfo]);

   // Helper function to get revaluation status display
   const getRevaluationStatusDisplay = (status) => {
      switch (status) {
         case 'pending':
            return {
               color: 'text-yellow-300 bg-yellow-500/20 border-yellow-400/30',
               text: 'Pending Review',
               icon: <Clock className="w-4 h-4" />
            };
         case 'completed':
            return {
               color: 'text-green-300 bg-green-500/20 border-green-400/30',
               text: 'Reviewed',
               icon: <CheckCircle className="w-4 h-4" />
            };
         case 'rejected':
            return {
               color: 'text-red-300 bg-red-500/20 border-red-400/30',
               text: 'Rejected',
               icon: <XCircle className="w-4 h-4" />
            };
         case 'in_review':
            return {
               color: 'text-amber-300 bg-amber-500/20 border-amber-400/30',
               text: 'In Review',
               icon: <Eye className="w-4 h-4" />
            };
         default:
            return {
               color: 'text-gray-300 bg-gray-500/20 border-gray-400/30',
               text: 'Unknown',
               icon: <AlertTriangle className="w-4 h-4" />
            };
      }
   };

   // Helper functions for display names
   const getStatusDisplayName = (status) => {
      switch (status) {
         case 'all': return 'All Status';
         case 'pending': return 'Pending';
         case 'in_review': return 'In Review';
         case 'completed': return 'Completed';
         case 'rejected': return 'Rejected';
         default: return 'All Status';
      }
   };

   const getSortDisplayName = (sort) => {
      switch (sort) {
         case 'newest': return 'Newest First';
         case 'oldest': return 'Oldest First';
         case 'status': return 'By Status';
         default: return 'Newest First';
      }
   };

   // Handler functions
   const handleStatusSelect = (status) => {
      setStatusFilter(status);
      setIsStatusDropdownOpen(false);
   };

   const handleSortSelect = (sort) => {
      setSortBy(sort);
      setIsSortDropdownOpen(false);
   };

   // Filter and sort revaluations
   const filteredRevaluations = revaluations ? revaluations
      .filter(reval => {
         // Status filter
         if (statusFilter !== 'all' && reval.status !== statusFilter) {
            return false;
         }

         // Search filter
         if (searchTerm) {
            const searchLower = searchTerm.toLowerCase();
            return (
               reval.examAttempt?.exam?.title?.toLowerCase().includes(searchLower) ||
               reval.examAttempt?.exam?.subject?.name?.toLowerCase().includes(searchLower) ||
               reval.examAttempt?.exam?.subject?.code?.toLowerCase().includes(searchLower) ||
               reval.questionText?.toLowerCase().includes(searchLower)
            );
         }

         return true;
      })
      .sort((a, b) => {
         switch (sortBy) {
            case 'newest':
               return new Date(b.requestDate) - new Date(a.requestDate);
            case 'oldest':
               return new Date(a.requestDate) - new Date(b.requestDate);
            case 'status':
               return a.status.localeCompare(b.status);
            default:
               return 0;
         }
      }) : [];

   const getStatusCounts = () => {
      if (!revaluations) return { all: 0, pending: 0, approved: 0, rejected: 0 };

      return revaluations.reduce((counts, reval) => {
         counts.all++;
         counts[reval.status] = (counts[reval.status] || 0) + 1;
         return counts;
      }, { all: 0, pending: 0, approved: 0, rejected: 0 });
   };

   const statusCounts = getStatusCounts();

   if (loading) {
      return (
         <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 py-36 px-6 font-inter">
            <div className="max-w-6xl mx-auto">
               <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-3xl p-8">
                  <div className="flex items-center justify-center space-x-3">
                     <div className="animate-spin w-8 h-8 border-2 border-purple-400 border-t-transparent rounded-full"></div>
                     <p className="text-white text-lg">Loading revaluation requests...</p>
                  </div>
               </div>
            </div>
         </div>
      );
   }

   if (error) {
      return (
         <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 py-36 px-6 font-inter">
            <div className="max-w-6xl mx-auto">
               <div className="backdrop-blur-2xl bg-red-500/10 border border-red-400/30 rounded-3xl p-8">
                  <div className="flex items-center space-x-3">
                     <AlertTriangle className="w-6 h-6 text-red-400" />
                     <div>
                        <p className="text-red-300 font-semibold">Error</p>
                        <p className="text-red-200">{error}</p>
                     </div>
                  </div>
               </div>
            </div>
         </div>
      );
   }

   return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 py-36 px-6 font-inter">
         <div className="max-w-6xl mx-auto space-y-8">
            {/* Header Section */}
            <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-3xl p-8">
               <div className="flex flex-col md:flex-row items-start md:items-center justify-between">
                  <div className="flex items-center space-x-4">
                     <Link
                        to="/student/dashboard"
                        className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-3 hover:bg-white/15 transition-all duration-300"
                     >
                        <ArrowLeft className="w-6 h-6 text-white" />
                     </Link>
                     <div>
                        <h1 className="text-4xl md:text-4xl font-bold text-white mb-2">
                           My Revaluation Requests
                        </h1>
                        <p className="text-white/70">Track the status of your exam revaluation requests</p>
                     </div>
                  </div>
                  <div className="mt-6 md:mt-0">
                     <div className="backdrop-blur-xl bg-purple-500/20 border border-purple-400/30 rounded-2xl px-4 py-2 flex items-center space-x-2">
                        <RotateCcw className="w-4 h-4 text-purple-300" />
                        <span className="text-purple-300 font-medium">
                           {statusCounts.all} Total Requests
                        </span>
                     </div>
                  </div>
               </div>
            </div>

            {/* Search and Filter Controls */}
            <div className="bg-white/5 relative z-20 border border-white/10 rounded-3xl p-6 mb-8">
               <div className="flex flex-col md:flex-row gap-4">
                  <div className="flex-1 relative">
                     <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-white/50 z-10 pointer-events-none" />
                     <input
                        type="text"
                        placeholder="Search by exam title, subject, or question..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-12 pr-4 py-3 backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl text-white placeholder-white/50 focus:outline-none focus:border-purple-400/50 focus:bg-white/15 transition-all relative z-0"
                     />
                  </div>

                  {/* Custom Dropdown for Status Filter */}
                  <div className="relative min-w-[180px] z-30">
                     <Filter className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-white/50 pointer-events-none z-10" />
                     <button
                        type="button"
                        onClick={() => setIsStatusDropdownOpen(!isStatusDropdownOpen)}
                        className="w-full pl-12 pr-10 py-3 text-left backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl text-white focus:outline-none focus:border-purple-400/50 focus:bg-white/15 transition-all appearance-none cursor-pointer"
                     >
                        {getStatusDisplayName(statusFilter)}
                     </button>
                     {/* Custom dropdown arrow */}
                     <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
                        <ChevronDown
                           className={`w-5 h-5 text-white/60 transition-transform duration-200 ${isStatusDropdownOpen ? 'rotate-180' : 'rotate-0'}`}
                        />
                     </div>
                     {/* Dropdown Menu */}
                     {isStatusDropdownOpen && (
                        <div className="absolute top-full mt-2 w-full z-50">
                           <div className="backdrop-blur-xl bg-white/20 border border-white/30 rounded-2xl p-2 shadow-2xl">
                              {['all', 'pending', 'in_review', 'completed', 'rejected'].map((status) => (
                                 <div
                                    key={status}
                                    onClick={() => handleStatusSelect(status)}
                                    className="p-3 text-white rounded-xl cursor-pointer hover:bg-white/20 transition-all duration-200"
                                 >
                                    {getStatusDisplayName(status)}
                                 </div>
                              ))}
                           </div>
                        </div>
                     )}
                  </div>

                  {/* Custom Dropdown for Sort */}
                  <div className="relative min-w-[160px] z-20">
                     <button
                        type="button"
                        onClick={() => setIsSortDropdownOpen(!isSortDropdownOpen)}
                        className="w-full pl-4 pr-10 py-3 text-left backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl text-white focus:outline-none focus:border-purple-400/50 focus:bg-white/15 transition-all appearance-none cursor-pointer"
                     >
                        {getSortDisplayName(sortBy)}
                     </button>
                     {/* Custom dropdown arrow */}
                     <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
                        <ChevronDown
                           className={`w-5 h-5 text-white/60 transition-transform duration-200 ${isSortDropdownOpen ? 'rotate-180' : 'rotate-0'}`}
                        />
                     </div>
                     {/* Dropdown Menu */}
                     {isSortDropdownOpen && (
                        <div className="absolute top-full mt-2 w-full z-40">
                           <div className="backdrop-blur-xl bg-white/20 border border-white/30 rounded-2xl p-2 shadow-2xl">
                              {['newest', 'oldest', 'status'].map((sort) => (
                                 <div
                                    key={sort}
                                    onClick={() => handleSortSelect(sort)}
                                    className="p-3 text-white rounded-xl cursor-pointer hover:bg-white/20 transition-all duration-200"
                                 >
                                    {getSortDisplayName(sort)}
                                 </div>
                              ))}
                           </div>
                        </div>
                     )}
                  </div>
               </div>
            </div>

            {/* Revaluation Requests List */}
            <div className="space-y-6">
               {filteredRevaluations.length > 0 ? (
                  filteredRevaluations.map((reval) => {
                     const statusDisplay = getRevaluationStatusDisplay(reval.status);

                     return (
                        <div
                           key={reval._id}
                           className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-2xl overflow-hidden"
                        >
                           <div className="p-6">
                              {/* Header */}
                              <div className="flex flex-col md:flex-row md:items-center justify-between mb-4">
                                 <div className="flex items-center space-x-3 mb-4 md:mb-0">
                                    <div className="backdrop-blur-xl bg-purple-500/20 border border-purple-400/30 rounded-xl p-2">
                                       <RotateCcw className="w-5 h-5 text-purple-300" />
                                    </div>
                                    <div>
                                       <h3 className="text-xl font-semibold text-white">
                                          {reval.examAttempt?.exam?.title || 'Unknown Exam'}
                                       </h3>
                                       <p className="text-white/70 text-sm">
                                          {reval.examAttempt?.exam?.subject?.name} ({reval.examAttempt?.exam?.subject?.code})
                                       </p>
                                    </div>
                                 </div>
                                 <div className="flex items-center space-x-3">
                                    <div className={`px-3 py-1 rounded-full border text-sm font-medium flex items-center space-x-1 ${statusDisplay.color}`}>
                                       {statusDisplay.icon}
                                       <span>{statusDisplay.text}</span>
                                    </div>
                                 </div>
                              </div>

                              {/* Details Grid */}
                              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                                 <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-xl p-3">
                                    <div className="flex items-center space-x-2 mb-1">
                                       <Calendar className="w-4 h-4 text-blue-300" />
                                       <p className="text-white/70 text-sm font-medium">Request Date</p>
                                    </div>
                                    <p className="text-white text-sm">
                                       {new Date(reval.requestDate).toLocaleDateString()}
                                    </p>
                                 </div>

                                 {reval.reviewDate && (
                                    <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-xl p-3">
                                       <div className="flex items-center space-x-2 mb-1">
                                          <Calendar className="w-4 h-4 text-green-300" />
                                          <p className="text-white/70 text-sm font-medium">Review Date</p>
                                       </div>
                                       <p className="text-white text-sm">
                                          {new Date(reval.reviewDate).toLocaleDateString()}
                                       </p>
                                    </div>
                                 )}

                                 <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-xl p-3">
                                    <div className="flex items-center space-x-2 mb-1">
                                       <Award className="w-4 h-4 text-purple-300" />
                                       <p className="text-white/70 text-sm font-medium">Final Score</p>
                                    </div>
                                    <p className="text-white text-sm font-semibold">
                                       {reval.finalScoreForQuestion !== undefined ? `${reval.finalScoreForQuestion} points` : '0 points'}
                                    </p>
                                 </div>
                              </div>

                              {/* Question Details */}
                              <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-xl p-4 mb-4">
                                 <h4 className="text-white font-medium mb-2">Question:</h4>
                                 <p className="text-white/90 mb-3">
                                    {reval.questionText || 'Question text not available'}
                                 </p>

                                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                       <p className="text-white/70 text-sm mb-1">Your Answer:</p>
                                       <p className="text-red-300 font-medium">
                                          {reval.studentAnswer || '[No Answer]'}
                                       </p>
                                    </div>
                                    <div>
                                       <p className="text-white/70 text-sm mb-1">Correct Answer:</p>
                                       <p className="text-green-300 font-medium">
                                          {reval.correctAnswer || 'N/A'}
                                       </p>
                                    </div>
                                 </div>
                              </div>

                              {/* Request Description */}
                              {reval.requestDescription && (
                                 <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-xl p-4 mb-4">
                                    <h4 className="text-white font-medium mb-2 flex items-center space-x-2">
                                       <MessageSquare className="w-4 h-4" />
                                       <span>Your Request Description:</span>
                                    </h4>
                                    <p className="text-white/90 italic">
                                       "{reval.requestDescription}"
                                    </p>
                                 </div>
                              )}

                              {/* Teacher Comments */}
                              {reval.teacherComments && (
                                 <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-xl p-4 mb-4">
                                    <h4 className="text-white font-medium mb-2 flex items-center space-x-2">
                                       <User className="w-4 h-4" />
                                       <span>Teacher Comments:</span>
                                    </h4>
                                    <p className="text-white/90 italic">
                                       "{reval.teacherComments}"
                                    </p>
                                 </div>
                              )}
                           </div>
                        </div>
                     );
                  })
               ) : (
                  <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-2xl p-12 text-center">
                     <RotateCcw className="w-16 h-16 text-white/30 mx-auto mb-4" />
                     <h3 className="text-2xl font-semibold text-white mb-2">
                        {searchTerm || statusFilter !== 'all' ? 'No matching requests found' : 'No revaluation requests yet'}
                     </h3>
                     <p className="text-white/70 mb-6">
                        {searchTerm || statusFilter !== 'all'
                           ? 'Try adjusting your search terms or filters.'
                           : 'When you apply for revaluations, they will appear here.'
                        }
                     </p>
                     {(!searchTerm && statusFilter === 'all') && (
                        <Link
                           to="/student/dashboard/my-results"
                           className="backdrop-blur-xl bg-purple-500/20 hover:bg-purple-500/30 border border-purple-400/30 px-6 py-3 rounded-xl font-medium text-purple-300 transition-all duration-300 inline-flex items-center space-x-2"
                        >
                           <Eye className="w-4 h-4" />
                           <span>View My Results</span>
                        </Link>
                     )}
                  </div>
               )}
            </div>
         </div>
      </div>
   );
};

export default StudentRevaluations;
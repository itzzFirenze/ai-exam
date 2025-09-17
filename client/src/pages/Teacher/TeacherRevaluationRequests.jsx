import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, FileCheck, User, Calendar, Clock, CheckCircle, XCircle, AlertCircle, Search, ArrowUpDown, ArrowUp, ArrowDown, Eye, Edit3 } from 'lucide-react';
import {
   listRevaluationRequests,
   reviewRevaluationRequest
} from '../../redux/actions/revaluationActions';
import { REVALUATION_REVIEW_RESET } from '../../redux/constants/revaluationConstants';
import RevaluationReviewModal from './RevaluationReviewModal';

const TeacherRevaluationRequests = () => {
   const [showReviewModal, setShowReviewModal] = useState(false);
   const [currentRevaluation, setCurrentRevaluation] = useState(null);
   const [newScore, setNewScore] = useState('');
   const [teacherComments, setTeacherComments] = useState('');
   const [reviewStatus, setReviewStatus] = useState('completed');
   const [message, setMessage] = useState(null);
   const [searchTerm, setSearchTerm] = useState('');
   const [sortOrder, setSortOrder] = useState('date');
   const [statusFilter, setStatusFilter] = useState('all');

   const [isStatusFilterDropdownOpen, setIsStatusFilterDropdownOpen] = useState(false);

   const dispatch = useDispatch();
   const navigate = useNavigate();

   const userLogin = useSelector((state) => state.userLogin);
   const { userInfo } = userLogin;

   const revaluationList = useSelector((state) => state.revaluationList);
   const { loading: loadingRequests, error: errorRequests, revaluations } = revaluationList;

   const revaluationReview = useSelector((state) => state.revaluationReview);
   const { loading: loadingReview, error: errorReview, success: successReview } = revaluationReview;

   useEffect(() => {
      if (userInfo && userInfo.role === 'teacher' && userInfo.isVerified) {
         dispatch(listRevaluationRequests());
      } else {
         navigate('/login?message=pending_verification');
      }

      if (successReview) {
         setMessage({
            type: 'success',
            text: 'Revaluation reviewed successfully!'
         });
         setShowReviewModal(false);
         setCurrentRevaluation(null);
         setNewScore('');
         setTeacherComments('');
         setReviewStatus('completed');
         dispatch(listRevaluationRequests());
         dispatch({ type: REVALUATION_REVIEW_RESET });
      }
      if (errorReview) {
         setMessage({
            type: 'error',
            text: `Error reviewing request: ${errorReview}`
         });
      }
   }, [dispatch, navigate, userInfo, successReview, errorReview]);

   useEffect(() => {
      const handleClickOutside = (event) => {
         if (isStatusFilterDropdownOpen && !event.target.closest('.relative')) {
            setIsStatusFilterDropdownOpen(false);
         }
      };

      document.addEventListener('mousedown', handleClickOutside);
      return () => {
         document.removeEventListener('mousedown', handleClickOutside);
      };
   }, [isStatusFilterDropdownOpen]);

   const openReviewModal = (request) => {
      setCurrentRevaluation(request);
      setNewScore(request.originalScoreForQuestion !== undefined ? request.originalScoreForQuestion : '');
      setTeacherComments(request.teacherComments || '');
      setReviewStatus(request.status === 'completed' || request.status === 'rejected' ? request.status : 'completed');
      setShowReviewModal(true);
      setMessage(null);
   };

   const submitReviewHandler = () => {
      if (!currentRevaluation) return;

      if (reviewStatus !== 'rejected' && (newScore === '' || isNaN(Number(newScore)))) {
         setMessage({
            type: 'error',
            text: 'New score is required and must be a number if not rejecting.'
         });
         return;
      }
      if (!teacherComments.trim()) {
         setMessage({
            type: 'error',
            text: 'Comments are required for review.'
         });
         return;
      }

      dispatch(reviewRevaluationRequest(
         currentRevaluation._id,
         Number(newScore),
         teacherComments,
         reviewStatus
      ));
   };

   const handleSortToggle = () => {
      if (sortOrder === 'date') {
         setSortOrder('asc');
      } else if (sortOrder === 'asc') {
         setSortOrder('desc');
      } else {
         setSortOrder('date');
      }
   };

   const getSortIcon = () => {
      switch (sortOrder) {
         case 'asc': return ArrowUp;
         case 'desc': return ArrowDown;
         case 'date': return ArrowUpDown;
         default: return ArrowUpDown;
      }
   };

   const getStatusColor = (status) => {
      switch (status) {
         case 'pending':
            return 'bg-yellow-500/20 text-yellow-300 border-yellow-400/30';
         case 'in_review':
            return 'bg-blue-500/20 text-blue-300 border-blue-400/30';
         case 'completed':
            return 'bg-green-500/20 text-green-300 border-green-400/30';
         case 'rejected':
            return 'bg-red-500/20 text-red-300 border-red-400/30';
         default:
            return 'bg-gray-500/20 text-gray-300 border-gray-400/30';
      }
   };

   const getStatusIcon = (status) => {
      switch (status) {
         case 'pending':
            return Clock;
         case 'in_review':
            return AlertCircle;
         case 'completed':
            return CheckCircle;
         case 'rejected':
            return XCircle;
         default:
            return Clock;
      }
   };

   const filteredAndSortedRevaluations = revaluations?.filter(request => {
      const matchesSearch =
         request.examTitle?.toLowerCase().includes(searchTerm.toLowerCase()) ||
         request.studentName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
         request.studentRegNo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
         request._id?.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus = statusFilter === 'all' || request.status === statusFilter;

      return matchesSearch && matchesStatus;
   }).sort((a, b) => {
      switch (sortOrder) {
         case 'asc':
            return a.examTitle?.toLowerCase().localeCompare(b.examTitle?.toLowerCase() || '');
         case 'desc':
            return b.examTitle?.toLowerCase().localeCompare(a.examTitle?.toLowerCase() || '');
         case 'date':
         default:
            return new Date(b.requestDate || 0) - new Date(a.requestDate || 0);
      }
   }) || [];

   useEffect(() => {
      if (message) {
         const timer = setTimeout(() => setMessage(null), 5000);
         return () => clearTimeout(timer);
      }
   }, [message]);

   const pendingCount = revaluations?.filter(r => r.status === 'pending').length || 0;
   const inReviewCount = revaluations?.filter(r => r.status === 'in_review').length || 0;

   return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 py-30 sm:py-36 px-4 sm:px-6 font-inter">
         <div className="max-w-7xl mx-auto">
            {/* Header Section */}
            <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-3xl p-4 sm:p-8 mb-6 sm:mb-8">
               <div className="flex flex-col md:flex-row items-start md:items-center justify-between">
                  <div className="flex items-center space-x-4">
                     <Link
                        to="/teacher/dashboard"
                        className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-3 hover:bg-white/15 transition-all duration-300"
                     >
                        <ArrowLeft className="w-6 h-6 text-white" />
                     </Link>
                     <div>
                        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-2">
                           Revaluation Requests
                        </h1>
                        <p className="text-white/70 text-sm sm:text-base">Review and manage student revaluation requests</p>
                     </div>
                  </div>
                  <div className="mt-6 md:mt-0 w-full md:w-auto grid grid-cols-2 gap-4">
                     <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl px-4 sm:px-6 py-3 text-center">
                        <p className="text-white/80 text-sm">
                           Pending <span className="block sm:inline">Reviews</span>
                        </p>
                        <p className="text-white font-semibold text-xl">{pendingCount + inReviewCount}</p>
                     </div>
                     <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl px-4 sm:px-6 py-3 text-center">
                        <p className="text-white/80 text-sm">
                           Total <span className="block sm:inline">Requests</span>
                        </p>
                        <p className="text-white font-semibold text-xl">{revaluations?.length || 0}</p>
                     </div>
                  </div>
               </div>
            </div>

            {/* Messages */}
            {message && (
               <div className={`backdrop-blur-2xl ${message.type === 'error' ? 'bg-red-500/10 border-red-400/30' : 'bg-green-500/10 border-green-400/30'} border rounded-2xl p-4 sm:p-6 mb-6 sm:mb-8`}>
                  <div className="flex items-center space-x-3">
                     {message.type === 'error' ?
                        <XCircle className="w-6 h-6 text-red-400 flex-shrink-0" /> :
                        <CheckCircle className="w-6 h-6 text-green-400 flex-shrink-0" />
                     }
                     <div>
                        <p className={`${message.type === 'error' ? 'text-red-300' : 'text-green-300'} font-semibold`}>
                           {message.type === 'error' ? 'Error' : 'Success'}
                        </p>
                        <p className={`${message.type === 'error' ? 'text-red-200' : 'text-green-200'} text-sm sm:text-base`}>
                           {message.text}
                        </p>
                     </div>
                  </div>
               </div>
            )}

            {/* Search and Filter Controls */}
            <div className="relative z-20 bg-white/5 border border-white/10 rounded-3xl p-4 sm:p-6 mb-6 sm:mb-8">
               <div className="flex flex-col md:flex-row gap-4">
                  <div className="flex-1 relative">
                     <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-white/50 z-10" />
                     <input
                        type="text"
                        placeholder="Search by exam title, student name, reg no, or ID..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-12 pr-4 py-3 backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl text-white placeholder-white/50 focus:outline-none focus:border-purple-400/50 focus:bg-white/15 transition-all"
                     />
                  </div>
                  <div className="relative min-w-[180px]">
                     <button
                        type="button"
                        onClick={() => setIsStatusFilterDropdownOpen(!isStatusFilterDropdownOpen)}
                        className="px-4 py-3 backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl text-white focus:outline-none focus:border-purple-400/50 focus:bg-white/15 transition-all cursor-pointer w-full text-left"
                     >
                        {statusFilter === 'all' ? 'All Status' :
                           statusFilter === 'pending' ? 'Pending' :
                              statusFilter === 'in_review' ? 'In Review' :
                                 statusFilter === 'completed' ? 'Completed' :
                                    statusFilter === 'rejected' ? 'Rejected' : 'Select Status'}
                     </button>
                     <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
                        <svg
                           className={`w-5 h-5 text-white/60 transition-transform duration-200 ${isStatusFilterDropdownOpen ? 'rotate-180' : 'rotate-0'}`}
                           fill="none"
                           stroke="currentColor"
                           viewBox="0 0 24 24"
                        >
                           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                     </div>
                     {/* Dropdown Menu */}
                     {isStatusFilterDropdownOpen && (
                        <div className="absolute top-full mt-2 w-full z-50">
                           <div className="bg-white/20 backdrop-blur-xl border border-white/30 rounded-2xl p-2 shadow-2xl">
                              <div
                                 onClick={() => {
                                    setStatusFilter('all');
                                    setIsStatusFilterDropdownOpen(false);
                                 }}
                                 className="p-3 text-white rounded-xl cursor-pointer hover:bg-white/20 transition-all duration-200 flex items-center justify-between"
                              >
                                 <span>All Status</span>
                                 {statusFilter === 'all' && (
                                    <CheckCircle className="w-4 h-4 text-green-400" />
                                 )}
                              </div>
                              <div
                                 onClick={() => {
                                    setStatusFilter('pending');
                                    setIsStatusFilterDropdownOpen(false);
                                 }}
                                 className="p-3 text-white rounded-xl cursor-pointer hover:bg-white/20 transition-all duration-200 flex items-center justify-between"
                              >
                                 <span>Pending</span>
                                 {statusFilter === 'pending' && (
                                    <CheckCircle className="w-4 h-4 text-green-400" />
                                 )}
                              </div>
                              <div
                                 onClick={() => {
                                    setStatusFilter('in_review');
                                    setIsStatusFilterDropdownOpen(false);
                                 }}
                                 className="p-3 text-white rounded-xl cursor-pointer hover:bg-white/20 transition-all duration-200 flex items-center justify-between"
                              >
                                 <span>In Review</span>
                                 {statusFilter === 'in_review' && (
                                    <CheckCircle className="w-4 h-4 text-green-400" />
                                 )}
                              </div>
                              <div
                                 onClick={() => {
                                    setStatusFilter('completed');
                                    setIsStatusFilterDropdownOpen(false);
                                 }}
                                 className="p-3 text-white rounded-xl cursor-pointer hover:bg-white/20 transition-all duration-200 flex items-center justify-between"
                              >
                                 <span>Completed</span>
                                 {statusFilter === 'completed' && (
                                    <CheckCircle className="w-4 h-4 text-green-400" />
                                 )}
                              </div>
                              <div
                                 onClick={() => {
                                    setStatusFilter('rejected');
                                    setIsStatusFilterDropdownOpen(false);
                                 }}
                                 className="p-3 text-white rounded-xl cursor-pointer hover:bg-white/20 transition-all duration-200 flex items-center justify-between"
                              >
                                 <span>Rejected</span>
                                 {statusFilter === 'rejected' && (
                                    <CheckCircle className="w-4 h-4 text-green-400" />
                                 )}
                              </div>
                           </div>
                        </div>
                     )}
                  </div>
               </div>
            </div>

            {/* Revaluation Requests Table/Cards */}
            {loadingRequests ? (
               <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-3xl p-8 overflow-hidden relative z-10">
                  <div className="flex items-center justify-center space-x-3">
                     <div className="animate-spin w-8 h-8 border-2 border-purple-400 border-t-transparent rounded-full"></div>
                     <p className="text-white text-lg">Loading revaluation requests...</p>
                  </div>
               </div>
            ) : errorRequests ? (
               <div className="backdrop-blur-2xl bg-red-500/10 border border-red-400/30 rounded-3xl p-4 sm:p-8">
                  <div className="flex items-center space-x-3">
                     <XCircle className="w-6 h-6 text-red-400 flex-shrink-0" />
                     <div>
                        <p className="text-red-300 font-semibold">Error</p>
                        <p className="text-red-200 text-sm sm:text-base">{errorRequests}</p>
                     </div>
                  </div>
               </div>
            ) : (
               <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-3xl overflow-hidden">
                  <div className="p-4 sm:p-6 border-b border-white/10">
                     <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                           <div className="backdrop-blur-xl bg-gradient-to-r from-blue-500/20 to-purple-500/20 border border-blue-400/30 rounded-2xl p-3">
                              <FileCheck className="w-6 h-6 text-blue-300" />
                           </div>
                           <h2 className="text-xl sm:text-2xl font-bold text-white">Revaluation Requests</h2>
                        </div>
                     </div>
                  </div>

                  {filteredAndSortedRevaluations.length === 0 ? (
                     <div className="p-8 sm:p-12 text-center">
                        <FileCheck className="w-16 h-16 text-white/30 mx-auto mb-4" />
                        <p className="text-white/70 text-lg mb-2">No revaluation requests found</p>
                        <p className="text-white/50 text-sm sm:text-base">
                           {revaluations?.length === 0
                              ? "No requests have been submitted yet"
                              : "Try adjusting your search or filter criteria"
                           }
                        </p>
                     </div>
                  ) : (
                     <>
                        {/* Desktop Table View - Hidden on mobile */}
                        <div className="hidden lg:block overflow-x-auto">
                           <table className="w-full">
                              <thead className="bg-white/10 border-b border-white/20">
                                 <tr>
                                    <th className="text-center p-6 text-white font-semibold align-middle">
                                       <div className="flex items-center justify-center space-x-2">
                                          <span>Exam Title</span>
                                          <button
                                             onClick={handleSortToggle}
                                             className="ml-2 p-1 rounded-lg hover:bg-white/10 transition-all duration-200"
                                             title={`Sort ${sortOrder === 'date' ? 'A-Z' : sortOrder === 'asc' ? 'Z-A' : 'Date'}`}
                                          >
                                             {React.createElement(getSortIcon(), {
                                                className: `w-4 h-4 ${sortOrder !== 'date' ? 'text-white/60' : 'text-white/60'}`
                                             })}
                                          </button>
                                       </div>
                                    </th>
                                    <th className="text-center p-6 text-white font-semibold align-middle">Student</th>
                                    <th className="text-center p-6 text-white font-semibold align-middle">Original Score</th>
                                    <th className="text-center p-6 text-white font-semibold align-middle">Request Date</th>
                                    <th className="text-center p-6 text-white font-semibold align-middle">Status</th>
                                    <th className="text-center p-6 text-white font-semibold align-middle">Actions</th>
                                 </tr>
                              </thead>
                              <tbody>
                                 {filteredAndSortedRevaluations.map((request, index) => {
                                    const StatusIcon = getStatusIcon(request.status);
                                    return (
                                       <tr
                                          key={request._id}
                                          className={`border-b border-white/10 hover:bg-white/5 transition-colors align-middle ${index % 2 === 0 ? 'bg-white/2' : ''}`}
                                       >
                                          <td className="p-6 align-middle text-center">
                                             <div className="flex items-center justify-center space-x-2">
                                                <span className="text-white font-medium">{request.examTitle}</span>
                                             </div>
                                          </td>
                                          <td className="p-6 align-middle text-center">
                                             <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full border bg-purple-500/20 text-purple-300 border-purple-400/30">
                                                <User className="w-4 h-4" />
                                                <span>{request.studentName}</span>
                                                <span className="text-purple-200">({request.studentRegNo})</span>
                                             </div>
                                          </td>
                                          <td className="p-6 align-middle text-center">
                                             <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full border bg-orange-500/20 text-orange-300 border-orange-400/30">
                                                <span>{request.originalScoreForQuestion !== undefined ? request.originalScoreForQuestion : 'N/A'}</span>
                                             </div>
                                          </td>
                                          <td className="p-6 align-middle text-center">
                                             <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full border bg-blue-500/20 text-blue-300 border-blue-400/30">
                                                <Calendar className="w-4 h-4" />
                                                <span>{new Date(request.requestDate).toLocaleDateString()}</span>
                                             </div>
                                          </td>
                                          <td className="p-6 align-middle text-center">
                                             <div className={`inline-flex items-center space-x-2 px-3 py-1 rounded-full border ${getStatusColor(request.status)}`}>
                                                <StatusIcon className="w-4 h-4" />
                                                <span className="capitalize">{request.status.replace('_', ' ')}</span>
                                             </div>
                                          </td>
                                          <td className="p-6 align-middle">
                                             <div className="flex items-center justify-center space-x-2">
                                                {(request.status === 'pending' || request.status === 'in_review') ? (
                                                   <button
                                                      onClick={() => openReviewModal(request)}
                                                      className="backdrop-blur-xl bg-green-500/20 hover:bg-green-500/30 border border-green-400/30 text-green-300 px-4 py-2 rounded-xl font-medium transition-all duration-300 flex items-center space-x-2 cursor-pointer"
                                                   >
                                                      <Edit3 className="w-4 h-4" />
                                                      <span>Review</span>
                                                   </button>
                                                ) : (
                                                   <button
                                                      onClick={() => openReviewModal(request)}
                                                      className="backdrop-blur-xl bg-purple-500/20 hover:bg-purple-500/30 border border-purple-400/30 text-purple-300 px-4 py-2 rounded-xl font-medium transition-all duration-300 flex items-center space-x-2 cursor-pointer"
                                                   >
                                                      <Eye className="w-4 h-4" />
                                                      <span>View</span>
                                                   </button>
                                                )}
                                             </div>
                                          </td>
                                       </tr>
                                    );
                                 })}
                              </tbody>
                           </table>
                        </div>

                        {/* Mobile Card View */}
                        <div className="lg:hidden space-y-4 p-4">
                           {filteredAndSortedRevaluations.map((request) => {
                              const StatusIcon = getStatusIcon(request.status);
                              return (
                                 <div
                                    key={request._id}
                                    className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-4 hover:bg-white/15 transition-all duration-300"
                                 >
                                    {/* Card Header */}
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 space-y-2 sm:space-y-0">
                                       <h3 className="text-white font-semibold text-lg truncate pr-2">
                                          {request.examTitle}
                                       </h3>
                                       <div className={`inline-flex items-center space-x-2 px-3 py-1 rounded-full border ${getStatusColor(request.status)} text-sm self-start sm:self-center`}>
                                          <StatusIcon className="w-3 h-3" />
                                          <span className="capitalize">{request.status.replace('_', ' ')}</span>
                                       </div>
                                    </div>

                                    {/* Card Content */}
                                    <div className="space-y-3 mb-4">
                                       {/* Student Info */}
                                       <div className="flex items-center justify-between">
                                          <span className="text-white/70 text-sm font-medium">Student:</span>
                                          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full border bg-purple-500/20 text-purple-300 border-purple-400/30 text-sm">
                                             <User className="w-3 h-3" />
                                             <div className="flex flex-wrap items-center justify-center gap-1">
                                                <span className="whitespace-nowrap">{request.studentName}</span>
                                                <span className="text-purple-200 whitespace-nowrap">({request.studentRegNo})</span>
                                             </div>
                                          </div>
                                       </div>

                                       {/* Original Score */}
                                       <div className="flex items-center justify-between">
                                          <span className="text-white/70 text-sm font-medium">Original Score:</span>
                                          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full border bg-orange-500/20 text-orange-300 border-orange-400/30 text-sm">
                                             <span>{request.originalScoreForQuestion !== undefined ? request.originalScoreForQuestion : 'N/A'}</span>
                                          </div>
                                       </div>

                                       {/* Request Date */}
                                       <div className="flex items-center justify-between">
                                          <span className="text-white/70 text-sm font-medium">Request Date:</span>
                                          <div className="text-right">
                                             <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full border bg-blue-500/20 text-blue-300 border-blue-400/30 text-sm">
                                                <Calendar className="w-3 h-3" />
                                                <span>{new Date(request.requestDate).toLocaleDateString()}</span>
                                             </div>
                                             <div className="text-white/50 text-xs mt-1">
                                                {new Date(request.requestDate).toLocaleTimeString()}
                                             </div>
                                          </div>
                                       </div>
                                    </div>

                                    {/* Action Button */}
                                    <div className="pt-2">
                                       {(request.status === 'pending' || request.status === 'in_review') ? (
                                          <button
                                             onClick={() => openReviewModal(request)}
                                             className="w-full backdrop-blur-xl bg-green-500/20 hover:bg-green-500/30 border border-green-400/30 text-green-300 px-4 py-2 rounded-xl font-medium transition-all duration-300 flex items-center justify-center space-x-2"
                                          >
                                             <Edit3 className="w-4 h-4" />
                                             <span>Review</span>
                                          </button>
                                       ) : (
                                          <button
                                             onClick={() => openReviewModal(request)}
                                             className="w-full backdrop-blur-xl bg-purple-500/20 hover:bg-purple-500/30 border border-purple-400/30 text-purple-300 px-4 py-2 rounded-xl font-medium transition-all duration-300 flex items-center justify-center space-x-2"
                                          >
                                             <Eye className="w-4 h-4" />
                                             <span>View</span>
                                          </button>
                                       )}
                                    </div>
                                 </div>
                              );
                           })}
                        </div>
                     </>
                  )}
               </div>
            )}
         </div>

         {/* Review Modal */}
         <RevaluationReviewModal
            showReviewModal={showReviewModal}
            currentRevaluation={currentRevaluation}
            newScore={newScore}
            setNewScore={setNewScore}
            teacherComments={teacherComments}
            setTeacherComments={setTeacherComments}
            reviewStatus={reviewStatus}
            setReviewStatus={setReviewStatus}
            message={message}
            loadingReview={loadingReview}
            onSubmit={submitReviewHandler}
            onClose={() => setShowReviewModal(false)}
            getStatusColor={getStatusColor}
            getStatusIcon={getStatusIcon}
         />
      </div>
   );
};

export default TeacherRevaluationRequests;
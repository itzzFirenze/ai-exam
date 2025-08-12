import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import {
   ArrowLeft,
   FileText,
   BookOpen,
   Users,
   Eye,
   Search,
   ArrowUpDown,
   ArrowUp,
   ArrowDown,
   Award,
   Calendar,
   User,
   Hash,
   CheckCircle,
   XCircle,
   Clock
} from 'lucide-react';
import { listAllExamAttemptsForTeacher } from '../../redux/actions/examActions';
import ExamDetailsModal from './ExamDetailsModal';

const TeacherResultView = () => {
   const [searchTerm, setSearchTerm] = useState('');
   const [sortOrder, setSortOrder] = useState('date');
   const [selectedExam, setSelectedExam] = useState(null);
   const [isModalOpen, setIsModalOpen] = useState(false);

   const dispatch = useDispatch();

   const examAttemptsAllList = useSelector((state) => state.examAttemptsAllList);
   const { loading, error, attempts } = examAttemptsAllList;

   useEffect(() => {
      dispatch(listAllExamAttemptsForTeacher());
   }, [dispatch]);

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

   const groupedExams = React.useMemo(() => {
      if (!attempts) return [];

      const examMap = new Map();

      attempts.forEach(attempt => {
         const examId = attempt.exam?._id;
         if (!examId) return;

         if (!examMap.has(examId)) {
            examMap.set(examId, {
               exam: attempt.exam,
               attempts: [],
               totalAttempts: 0,
               latestAttemptDate: attempt.createdAt,
               averageScore: 0
            });
         }

         const examGroup = examMap.get(examId);
         examGroup.attempts.push(attempt);
         examGroup.totalAttempts++;

         if (new Date(attempt.createdAt) > new Date(examGroup.latestAttemptDate)) {
            examGroup.latestAttemptDate = attempt.createdAt;
         }
      });

      examMap.forEach(examGroup => {
         const totalScore = examGroup.attempts.reduce((sum, attempt) => sum + (attempt.totalScore || 0), 0);
         examGroup.averageScore = examGroup.totalAttempts > 0 ? (totalScore / examGroup.totalAttempts).toFixed(1) : 0;
      });

      return Array.from(examMap.values());
   }, [attempts]);

   const filteredAndSortedExams = groupedExams?.filter(examGroup => {
      const matchesSearch = examGroup.exam?.title?.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesSearch;
   }).sort((a, b) => {
      switch (sortOrder) {
         case 'asc':
            return (a.exam?.title || '').toLowerCase().localeCompare((b.exam?.title || '').toLowerCase());
         case 'desc':
            return (b.exam?.title || '').toLowerCase().localeCompare((a.exam?.title || '').toLowerCase());
         case 'date':
         default:
            return new Date(b.latestAttemptDate) - new Date(a.latestAttemptDate);
      }
   }) || [];

   const handleViewDetails = (examGroup) => {
      setSelectedExam(examGroup);
      setIsModalOpen(true);
   };

   const handleCloseModal = () => {
      setIsModalOpen(false);
      setSelectedExam(null);
   };

   const totalExams = groupedExams?.length || 0;
   const totalAttempts = attempts?.length || 0;

   return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 py-36 px-6 font-inter">
         <div className="max-w-7xl mx-auto">
            {/* Header Section */}
            <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-3xl p-8 mb-8">
               <div className="flex flex-col md:flex-row items-start md:items-center justify-between">
                  <div className="flex items-center space-x-4">
                     <Link
                        to="/teacher/dashboard"
                        className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-3 hover:bg-white/15 transition-all duration-300"
                     >
                        <ArrowLeft className="w-6 h-6 text-white" />
                     </Link>
                     <div>
                        <h1 className="text-4xl md:text-5xl font-bold text-white mb-2">
                           Exam Results Overview
                        </h1>
                        <p className="text-white/70">Overview of all your examinations and student participation</p>
                     </div>
                  </div>
                  <div className="mt-6 md:mt-0 grid grid-cols-2 gap-4">
                     <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl px-6 py-3">
                        <p className="text-white/80 text-sm">Total Exams</p>
                        <p className="text-white font-semibold text-xl">{totalExams}</p>
                     </div>
                     <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl px-6 py-3">
                        <p className="text-white/80 text-sm">Total Attempts</p>
                        <p className="text-white font-semibold text-xl">{totalAttempts}</p>
                     </div>
                  </div>
               </div>
            </div>

            {/* Error Message */}
            {error && (
               <div className="backdrop-blur-2xl bg-red-500/10 border border-red-400/30 rounded-2xl p-6 mb-8">
                  <div className="flex items-center space-x-3">
                     <XCircle className="w-6 h-6 text-red-400" />
                     <div>
                        <p className="text-red-300 font-semibold">Error</p>
                        <p className="text-red-200">{error}</p>
                     </div>
                  </div>
               </div>
            )}

            {/* Search Controls */}
            <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-3xl p-6 mb-8">
               <div className="flex flex-col md:flex-row gap-4">
                  <div className="flex-1 relative">
                     <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-white/50 z-10" />
                     <input
                        type="text"
                        placeholder="Search by exam title..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-12 pr-4 py-3 backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl text-white placeholder-white/50 focus:outline-none focus:border-purple-400/50 focus:bg-white/15 transition-all"
                     />
                  </div>
               </div>
            </div>

            {/* Results Table */}
            {loading ? (
               <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-3xl p-8">
                  <div className="flex items-center justify-center space-x-3">
                     <div className="animate-spin w-8 h-8 border-2 border-purple-400 border-t-transparent rounded-full"></div>
                     <p className="text-white text-lg">Loading exam data...</p>
                  </div>
               </div>
            ) : (
               <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-3xl overflow-hidden">
                  <div className="p-6 border-b border-white/10">
                     <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                           <div className="backdrop-blur-xl bg-gradient-to-r from-blue-500/20 to-purple-500/20 border border-blue-400/30 rounded-2xl p-3">
                              <Award className="w-6 h-6 text-blue-300" />
                           </div>
                           <h2 className="text-2xl font-bold text-white">Exam Overview</h2>
                        </div>
                     </div>
                  </div>

                  {!groupedExams || groupedExams.length === 0 ? (
                     <div className="p-12 text-center">
                        <FileText className="w-16 h-16 text-white/30 mx-auto mb-4" />
                        <p className="text-white/70 text-lg">No exam attempts found</p>
                        <p className="text-white/50">Student submissions will appear here once they complete your exams</p>
                     </div>
                  ) : filteredAndSortedExams.length === 0 ? (
                     <div className="p-12 text-center">
                        <Search className="w-16 h-16 text-white/30 mx-auto mb-4" />
                        <p className="text-white/70 text-lg">No results match your search</p>
                        <p className="text-white/50">Try adjusting your search terms</p>
                     </div>
                  ) : (
                     <div className="overflow-x-auto">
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
                                             className: `w-4 h-4 ${sortOrder !== 'date' ? 'text-purple-400' : 'text-white/60'}`
                                          })}
                                       </button>
                                    </div>
                                 </th>
                                 <th className="text-center p-6 text-white font-semibold align-middle">Total Marks</th>
                                 <th className="text-center p-6 text-white font-semibold align-middle">Students Attempted</th>
                                 <th className="text-center p-6 text-white font-semibold align-middle">Average Score</th>
                                 <th className="text-center p-6 text-white font-semibold align-middle">Latest Submission</th>
                                 <th className="text-center p-6 text-white font-semibold align-middle">Actions</th>
                              </tr>
                           </thead>
                           <tbody>
                              {filteredAndSortedExams.map((examGroup, index) => (
                                 <tr
                                    key={examGroup.exam._id}
                                    className={`border-b border-white/10 hover:bg-white/5 transition-colors align-middle ${index % 2 === 0 ? 'bg-white/2' : ''}`}
                                 >
                                    <td className="p-6 align-middle text-center">
                                       <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full border bg-blue-500/20 text-blue-300 border-blue-400/30">
                                          <BookOpen className="w-4 h-4" />
                                          <span className="font-medium">{examGroup.exam?.title || 'N/A'}</span>
                                       </div>
                                    </td>
                                    <td className="p-6 align-middle text-center">
                                       <div className="text-white font-semibold text-lg">
                                          {examGroup.exam?.totalMarks || 'N/A'}
                                       </div>
                                    </td>
                                    <td className="p-6 align-middle text-center">
                                       <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full border bg-green-500/20 text-green-300 border-green-400/30">
                                          <Users className="w-4 h-4" />
                                          <span className="font-semibold">{examGroup.totalAttempts}</span>
                                       </div>
                                    </td>
                                    <td className="p-6 align-middle text-center">
                                       <div className="text-white font-semibold text-lg">
                                          {examGroup.averageScore} / {examGroup.exam?.totalMarks || 'N/A'}
                                       </div>
                                       <div className="text-white/50 text-sm">
                                          {examGroup.exam?.totalMarks ? `${((examGroup.averageScore / examGroup.exam.totalMarks) * 100).toFixed(1)}%` : 'N/A'}
                                       </div>
                                    </td>
                                    <td className="p-6 align-middle text-center">
                                       <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full border bg-purple-500/20 text-purple-300 border-purple-400/30">
                                          <Calendar className="w-4 h-4" />
                                          <span>{new Date(examGroup.latestAttemptDate).toLocaleDateString()}</span>
                                       </div>
                                       <div className="text-white/50 text-sm mt-1">
                                          {new Date(examGroup.latestAttemptDate).toLocaleTimeString()}
                                       </div>
                                    </td>
                                    <td className="p-6 align-middle">
                                       <div className="flex items-center justify-center">
                                          <button
                                             onClick={() => handleViewDetails(examGroup)}
                                             className="backdrop-blur-xl bg-purple-500/20 hover:bg-purple-500/30 border border-purple-400/30 text-purple-300 px-4 py-2 rounded-xl font-medium transition-all duration-300 flex items-center space-x-2 cursor-pointer"
                                          >
                                             <Eye className="w-4 h-4" />
                                             <span>View Details</span>
                                          </button>
                                       </div>
                                    </td>
                                 </tr>
                              ))}
                           </tbody>
                        </table>
                     </div>
                  )}
               </div>
            )}
         </div>

         {/* Exam Details Modal */}
         {isModalOpen && selectedExam && (
            <ExamDetailsModal
               examGroup={selectedExam}
               onClose={handleCloseModal}
            />
         )}
      </div>
   );
};

export default TeacherResultView;
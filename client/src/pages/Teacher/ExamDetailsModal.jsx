import React, { useState, useEffect } from 'react';
import {
   X,
   User,
   Hash,
   Calendar,
   Award,
   Clock,
   BookOpen,
   Users,
   TrendingUp,
   TrendingDown,
   Minus,
   ArrowUpDown,
   ArrowUp,
   ArrowDown,
   Search,
   Download,
   Eye,
   FileText,
   Table,
   CheckCircle
} from 'lucide-react';
import StudentAttemptModal from './StudentAttemptModal';

const ExamDetailsModal = ({ examGroup, onClose }) => {
   const [searchTerm, setSearchTerm] = useState('');
   const [sortOrder, setSortOrder] = useState('score');
   const [selectedAttempt, setSelectedAttempt] = useState(null);
   const [isAttemptModalOpen, setIsAttemptModalOpen] = useState(false);
   const [isExporting, setIsExporting] = useState(false);

   useEffect(() => {
      if (examGroup) {
         const scrollY = window.scrollY;

         document.body.style.position = 'fixed';
         document.body.style.top = `-${scrollY}px`;
         document.body.style.left = '0';
         document.body.style.right = '0';
         document.body.style.overflow = 'hidden';
         document.body.style.width = '100%';

         return () => {
            document.body.style.position = '';
            document.body.style.top = '';
            document.body.style.left = '';
            document.body.style.right = '';
            document.body.style.overflow = '';
            document.body.style.width = '';

            window.scrollTo(0, scrollY);
         };
      }
   }, [examGroup]);

   if (!examGroup) return null;

   const { exam, attempts, totalAttempts, averageScore } = examGroup;

   const handleSortToggle = () => {
      if (sortOrder === 'score') {
         setSortOrder('name-asc');
      } else if (sortOrder === 'name-asc') {
         setSortOrder('name-desc');
      } else if (sortOrder === 'name-desc') {
         setSortOrder('date');
      } else {
         setSortOrder('score');
      }
   };

   const getSortIcon = () => {
      switch (sortOrder) {
         case 'name-asc': return ArrowUp;
         case 'name-desc': return ArrowDown;
         case 'date': return Clock;
         case 'score': return TrendingDown;
         default: return ArrowUpDown;
      }
   };

   const getSortLabel = () => {
      switch (sortOrder) {
         case 'score': return 'Score (High to Low)';
         case 'name-asc': return 'Name (A-Z)';
         case 'name-desc': return 'Name (Z-A)';
         case 'date': return 'Date (Latest First)';
         default: return 'Sort';
      }
   };

   const getGradeColor = (score, totalMarks) => {
      const percentage = (score / totalMarks) * 100;
      if (percentage >= 90) return 'text-green-300 bg-green-500/20 border-green-400/30';
      if (percentage >= 80) return 'text-blue-300 bg-blue-500/20 border-blue-400/30';
      if (percentage >= 70) return 'text-yellow-300 bg-yellow-500/20 border-yellow-400/30';
      if (percentage >= 60) return 'text-orange-300 bg-orange-500/20 border-orange-400/30';
      return 'text-red-300 bg-red-500/20 border-red-400/30';
   };

   const getPerformanceIcon = (score, totalMarks) => {
      const percentage = (score / totalMarks) * 100;
      if (percentage >= 80) return <TrendingUp className="w-4 h-4" />;
      if (percentage >= 60) return <Minus className="w-4 h-4" />;
      return <TrendingDown className="w-4 h-4" />;
   };

   const getPerformanceLabel = (score, totalMarks) => {
      const percentage = (score / totalMarks) * 100;
      if (percentage >= 90) return 'Excellent';
      if (percentage >= 80) return 'Good';
      if (percentage >= 70) return 'Average';
      if (percentage >= 60) return 'Below Average';
      return 'Poor';
   };

   const filteredAndSortedAttempts = attempts?.filter(attempt => {
      const matchesSearch =
         attempt.student?.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
         attempt.student?.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
         attempt.student?.registrationNo?.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesSearch;
   }).sort((a, b) => {
      switch (sortOrder) {
         case 'score':
            return (b.totalScore || 0) - (a.totalScore || 0);
         case 'name-asc':
            return (a.student?.firstName || '').toLowerCase().localeCompare((b.student?.firstName || '').toLowerCase());
         case 'name-desc':
            return (b.student?.firstName || '').toLowerCase().localeCompare((a.student?.firstName || '').toLowerCase());
         case 'date':
         default:
            return new Date(b.createdAt) - new Date(a.createdAt);
      }
   }) || [];

   const handleViewAttempt = (attempt) => {
      setSelectedAttempt(attempt);
      setIsAttemptModalOpen(true);
   };

   const handleCloseAttemptModal = () => {
      setIsAttemptModalOpen(false);
      setSelectedAttempt(null);
   };

   // Export functionality
   const exportToCSV = async () => {
      setIsExporting(true);

      try {
         // Prepare CSV data
         const csvData = [
            // Header row
            ['Student Name', 'Student ID', 'Score', 'Total Marks', 'Percentage', 'Performance', 'Grade', 'Submission Date', 'Submission Time']
         ];

         // Add data rows
         filteredAndSortedAttempts.forEach(attempt => {
            const percentage = ((attempt.totalScore || 0) / (exam?.totalMarks || 1)) * 100;
            const performance = getPerformanceLabel(attempt.totalScore || 0, exam?.totalMarks || 1);
            const grade = percentage >= 90 ? 'A+' :
               percentage >= 80 ? 'A' :
                  percentage >= 70 ? 'B' :
                     percentage >= 60 ? 'C' : 'F';

            const submissionDate = new Date(attempt.createdAt);

            csvData.push([
               `${attempt.student?.firstName || ''} ${attempt.student?.lastName || ''}`.trim(),
               attempt.student?.registrationNo || 'N/A',
               attempt.totalScore || 0,
               exam?.totalMarks || 0,
               percentage.toFixed(1) + '%',
               performance,
               grade,
               submissionDate.toLocaleDateString(),
               submissionDate.toLocaleTimeString()
            ]);
         });

         // Convert to CSV string
         const csvContent = csvData.map(row =>
            row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')
         ).join('\n');

         // Add BOM for proper UTF-8 encoding in Excel
         const BOM = '\uFEFF';
         const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });

         // Create download link
         const link = document.createElement('a');
         const url = URL.createObjectURL(blob);
         link.setAttribute('href', url);

         // Generate filename with exam title and current date
         const fileName = `${exam?.title?.replace(/[^a-z0-9]/gi, '_') || 'exam'}_results_${new Date().toISOString().split('T')[0]}.csv`;
         link.setAttribute('download', fileName);

         // Trigger download
         document.body.appendChild(link);
         link.click();
         document.body.removeChild(link);

         // Clean up
         URL.revokeObjectURL(url);

         // Show success feedback
         setTimeout(() => {
            setIsExporting(false);
         }, 1000);

      } catch (error) {
         console.error('Error exporting CSV:', error);
         setIsExporting(false);
         alert('Failed to export results. Please try again.');
      }
   };

   const highestScore = Math.max(...attempts.map(a => a.totalScore || 0));
   const lowestScore = Math.min(...attempts.map(a => a.totalScore || 0));
   const passCount = attempts.filter(a => ((a.totalScore || 0) / (exam?.totalMarks || 1)) * 100 >= 50).length;
   const passRate = totalAttempts > 0 ? ((passCount / totalAttempts) * 100).toFixed(1) : 0;

   return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
         <div className="bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 border border-white/20 rounded-3xl w-full max-w-6xl max-h-[95vh] h-[95vh] overflow-hidden flex flex-col">
            {/* Header */}
            <div className="px-6 py-4 border-b border-white/20 backdrop-blur-xl bg-white/5 flex-shrink-0">
               <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                     <div className="backdrop-blur-xl bg-gradient-to-r from-blue-500/20 to-purple-500/20 border border-blue-400/30 rounded-2xl p-3">
                        <BookOpen className="w-6 h-6 text-blue-300" />
                     </div>
                     <div>
                        <h2 className="text-2xl font-bold text-white items-start flex">{exam?.title}</h2>
                        <p className="text-white/70">Detailed student results and performance analytics</p>
                     </div>
                  </div>
                  <button
                     onClick={onClose}
                     className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-3 hover:bg-white/15 transition-all duration-300 text-white hover:text-white-300 cursor-pointer"
                  >
                     <X className="w-6 h-6" />
                  </button>
               </div>
            </div>

            {/* Statistics Cards */}
            <div className="p-2 border-b border-white/20 flex-shrink-0">
               <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
                  <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl p-2 text-center">
                     <Users className="w-5 h-5 text-blue-300 mx-auto mb-1" />
                     <p className="text-white/80 text-xs">Total Attempts</p>
                     <p className="text-white font-bold text-sm">{totalAttempts}</p>
                  </div>
                  <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl p-2 text-center">
                     <Award className="w-5 h-5 text-yellow-300 mx-auto mb-1" />
                     <p className="text-white/80 text-xs">Average Score</p>
                     <p className="text-white font-bold text-sm">{averageScore}/{exam?.totalMarks}</p>
                  </div>
                  <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl p-2 text-center">
                     <TrendingUp className="w-5 h-5 text-green-300 mx-auto mb-1" />
                     <p className="text-white/80 text-xs">Highest Score</p>
                     <p className="text-white font-bold text-sm">{highestScore}/{exam?.totalMarks}</p>
                  </div>
                  <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl p-2 text-center">
                     <TrendingDown className="w-5 h-5 text-red-300 mx-auto mb-1" />
                     <p className="text-white/80 text-xs">Lowest Score</p>
                     <p className="text-white font-bold text-sm">{lowestScore}/{exam?.totalMarks}</p>
                  </div>
                  <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl p-2 text-center">
                     <Award className="w-5 h-5 text-purple-300 mx-auto mb-1" />
                     <p className="text-white/80 text-xs">Pass Rate (50%+)</p>
                     <p className="text-white font-bold text-sm">{passRate}%</p>
                  </div>
               </div>
            </div>

            {/* Search and Controls */}
            <div className="p-6 border-b border-white/20 flex-shrink-0">
               <div className="flex flex-col md:flex-row gap-4">
                  <div className="flex-1 relative">
                     <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-white/50 z-10" />
                     <input
                        type="text"
                        placeholder="Search by student name or ID..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-12 pr-4 py-3 backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl text-white placeholder-white/50 focus:outline-none focus:border-purple-400/50 focus:bg-white/15 transition-all"
                     />
                  </div>
                  <button
                     onClick={handleSortToggle}
                     className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl px-4 py-3 hover:bg-white/15 transition-all duration-300 flex items-center space-x-2 cursor-pointer min-w-56"
                  >
                     {React.createElement(getSortIcon(), { className: "w-5 h-5 text-purple-400" })}
                     <span className="text-white font-medium">{getSortLabel()}</span>
                  </button>
               </div>
            </div>

            {/* Student Results Table */}
            <div className="flex-1 overflow-auto min-h-0">
               {filteredAndSortedAttempts.length === 0 ? (
                  <div className="p-12 text-center">
                     <Search className="w-16 h-16 text-white/30 mx-auto mb-4" />
                     <p className="text-white/70 text-lg">No results match your search</p>
                     <p className="text-white/50">Try adjusting your search terms</p>
                  </div>
               ) : (
                  <table className="w-full">
                     <thead className="sticky top-0 bg-white/10 backdrop-blur-xl border-b border-white/20">
                        <tr>
                           <th className="text-left p-4 text-white font-semibold">Student</th>
                           <th className="text-center p-4 text-white font-semibold">Student ID</th>
                           <th className="text-center p-4 text-white font-semibold">Score</th>
                           <th className="text-center p-4 text-white font-semibold">Percentage</th>
                           <th className="text-center p-4 text-white font-semibold">Performance</th>
                           <th className="text-center p-4 text-white font-semibold">Submission Time</th>
                           <th className="text-center p-4 text-white font-semibold">Actions</th>
                        </tr>
                     </thead>
                     <tbody>
                        {filteredAndSortedAttempts.map((attempt, index) => {
                           const percentage = ((attempt.totalScore || 0) / (exam?.totalMarks || 1)) * 100;
                           return (
                              <tr
                                 key={attempt._id}
                                 className={`border-b border-white/10 hover:bg-white/5 transition-colors ${index % 2 === 0 ? 'bg-white/2' : ''}`}
                              >
                                 <td className="p-4">
                                    <div className="flex items-center space-x-3">
                                       <div className="backdrop-blur-xl bg-blue-500/20 border border-blue-400/30 rounded-full p-2">
                                          <User className="w-4 h-4 text-blue-300" />
                                       </div>
                                       <div>
                                          <p className="text-white font-medium">
                                             {attempt.student?.firstName} {attempt.student?.lastName}
                                          </p>
                                       </div>
                                    </div>
                                 </td>
                                 <td className="p-4 text-center">
                                    <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full border bg-purple-500/20 text-purple-300 border-purple-400/30">
                                       <Hash className="w-4 h-4" />
                                       <span>{attempt.student?.registrationNo || 'N/A'}</span>
                                    </div>
                                 </td>
                                 <td className="p-4 text-center">
                                    <div className={`inline-flex items-center space-x-2 px-3 py-2 rounded-full border font-bold ${getGradeColor(attempt.totalScore || 0, exam?.totalMarks || 1)}`}>
                                       <Award className="w-4 h-4" />
                                       <span>{attempt.totalScore || 0} / {exam?.totalMarks || 'N/A'}</span>
                                    </div>
                                 </td>
                                 <td className="p-4 text-center">
                                    <div className="text-white font-semibold text-lg">
                                       {percentage.toFixed(1)}%
                                    </div>
                                 </td>
                                 <td className="p-4 text-center">
                                    <div className={`inline-flex items-center space-x-2 px-3 py-1 rounded-full border ${getGradeColor(attempt.totalScore || 0, exam?.totalMarks || 1)}`}>
                                       {getPerformanceIcon(attempt.totalScore || 0, exam?.totalMarks || 1)}
                                       <span className="font-medium">
                                          {getPerformanceLabel(attempt.totalScore || 0, exam?.totalMarks || 1)}
                                       </span>
                                    </div>
                                 </td>
                                 <td className="p-4 text-center">
                                    <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full border bg-green-500/20 text-green-300 border-green-400/30">
                                       <Calendar className="w-4 h-4" />
                                       <span>{new Date(attempt.createdAt).toLocaleDateString()}</span>
                                    </div>
                                    <div className="text-white/50 text-sm mt-1">
                                       {new Date(attempt.createdAt).toLocaleTimeString()}
                                    </div>
                                 </td>
                                 <td className="p-4 text-center">
                                    <button
                                       onClick={() => handleViewAttempt(attempt)}
                                       className="backdrop-blur-xl bg-purple-500/20 hover:bg-purple-500/30 border border-purple-400/30 text-purple-300 px-3 py-2 rounded-xl font-medium transition-all duration-300 flex items-center space-x-2 mx-auto cursor-pointer"
                                    >
                                       <Eye className="w-4 h-4" />
                                       <span>View</span>
                                    </button>
                                 </td>
                              </tr>
                           );
                        })}
                     </tbody>
                  </table>
               )}
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-white/20 backdrop-blur-xl bg-white/5 flex-shrink-0">
               <div className="flex items-center justify-between">
                  <div className="text-white/70">
                     Showing {filteredAndSortedAttempts.length} of {totalAttempts} students
                  </div>
                  <div className="flex items-center space-x-3">
                     <button
                        onClick={exportToCSV}
                        disabled={isExporting || filteredAndSortedAttempts.length === 0}
                        className="backdrop-blur-xl bg-green-500/20 hover:bg-green-500/30 disabled:bg-green-500/10 disabled:cursor-not-allowed border border-green-400/30 text-green-300 disabled:text-green-300/50 px-4 py-2 rounded-xl font-medium transition-all duration-300 flex items-center space-x-2 cursor-pointer"
                     >
                        {isExporting ? (
                           <>
                              <CheckCircle className="w-4 h-4 animate-pulse" />
                              <span>Exporting...</span>
                           </>
                        ) : (
                           <>
                              <Download className="w-4 h-4" />
                              <span>Export Results</span>
                           </>
                        )}
                     </button>
                     <button
                        onClick={onClose}
                        className="backdrop-blur-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white px-4 py-2 rounded-xl font-medium transition-all duration-300 cursor-pointer"
                     >
                        Close
                     </button>
                  </div>
               </div>
            </div>
         </div>

         {/* Student Attempt Modal */}
         {isAttemptModalOpen && selectedAttempt && (
            <StudentAttemptModal
               attempt={selectedAttempt}
               exam={exam}
               onClose={handleCloseAttemptModal}
            />
         )}
      </div>
   );
};

export default ExamDetailsModal;
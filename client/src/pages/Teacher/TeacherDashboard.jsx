import React, { useState, useEffect } from 'react';
import { FileText, PlusCircle, BookOpen, BookOpenCheck, RotateCcw, User, ClipboardList, FileQuestion, Calendar } from 'lucide-react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import axios from 'axios';

const TeacherDashboard = () => {
   const userLogin = useSelector((state) => state.userLogin);
   const { userInfo } = userLogin;

   const [stats, setStats] = useState({
      totalQuestions: 0,
      activeExams: 0,
      pendingRevaluations: 0,
      mySubjects: 0,
      loading: true
   });

   useEffect(() => {
      const fetchStats = async () => {
         try {
            const config = {
               headers: {
                  Authorization: `Bearer ${userInfo.token}`,
               },
            };

            const response = await axios.get('/api/teachers/stats', config);

            // Debug: Log the entire response
            console.log('API Response:', response.data);

            setStats({
               ...response.data,
               loading: false
            });
         } catch (error) {
            console.error('Error fetching stats:', error);
            console.error('Error response:', error.response?.data);
            console.error('Error status:', error.response?.status);

            setStats(prev => ({ ...prev, loading: false }));
         }
      };

      if (userInfo && userInfo.token) {
         fetchStats();
      }
   }, [userInfo]);

   const dashboardCards = [
      {
         title: 'Generate Questions',
         description: 'Create and manage questions for your subjects using AI assistance',
         link: '/teacher/dashboard/question-generation',
         icon: FileQuestion,
         gradient: 'from-blue-500/20 to-cyan-500/20',
         borderColor: 'border-blue-400/30',
         hoverGradient: 'hover:from-blue-500/30 hover:to-cyan-500/30'
      },
      {
         title: 'Create Exam',
         description: 'Design and configure new examinations for your courses',
         link: '/teacher/dashboard/exam-creation',
         icon: PlusCircle,
         gradient: 'from-green-500/20 to-emerald-500/20',
         borderColor: 'border-green-400/30',
         hoverGradient: 'hover:from-green-500/30 hover:to-emerald-500/30'
      },
      {
         title: 'Results',
         description: 'View and manage student results and performance',
         link: '/teacher/dashboard/results',
         icon: BookOpenCheck,
         gradient: 'from-purple-500/20 to-pink-500/20',
         borderColor: 'border-purple-400/30',
         hoverGradient: 'hover:from-purple-500/30 hover:to-pink-500/30'
      },
      {
         title: 'Revaluation Requests',
         description: 'Review and process student revaluation requests',
         link: '/teacher/dashboard/revaluation-requests',
         icon: RotateCcw,
         gradient: 'from-orange-500/20 to-red-500/20',
         borderColor: 'border-orange-400/30',
         hoverGradient: 'hover:from-orange-500/30 hover:to-red-500/30'
      }
   ];

   const statsCards = [
      {
         label: 'Total Questions',
         value: stats.loading ? '...' : stats.totalQuestions.toString(),
         icon: FileText,
         description: 'Questions created by you'
      },
      {
         label: 'Active Exams',
         value: stats.loading ? '...' : stats.activeExams.toString(),
         icon: Calendar,
         description: 'Currently running examinations'
      },
      {
         label: 'Pending Revaluations',
         value: stats.loading ? '...' : stats.pendingRevaluations.toString(),
         icon: ClipboardList,
         description: 'Awaiting your review'
      },
      {
         label: 'My Subjects',
         value: stats.loading ? '...' : stats.mySubjects.toString(),
         icon: BookOpen,
         description: 'Subjects assigned to you'
      }
   ];

   return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 py-36 px-6">
         <div className="max-w-7xl mx-auto">
            {/* Header Section */}
            <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-3xl p-8 mb-8 select-none">
               <div className="flex flex-col md:flex-row items-start md:items-center justify-between">
                  <div>
                     <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
                        Teacher Dashboard
                     </h1>
                     {userInfo && (
                        <div className="flex items-center space-x-3">
                           <div className="w-12 h-12 rounded-full bg-gradient-to-r from-blue-500 to-cyan-500 flex items-center justify-center">
                              <span className="text-white font-bold text-lg">
                                 {userInfo.profile?.firstName?.charAt(0).toUpperCase() || userInfo.email?.charAt(0).toUpperCase()}
                              </span>
                           </div>
                           <div>
                              <p className="text-white/90 text-lg">Welcome back!</p>
                              <p className="text-blue-300 font-medium">
                                 {userInfo.profile ? `${userInfo.profile.firstName} ${userInfo.profile.lastName}` : userInfo.email}
                              </p>
                           </div>
                        </div>
                     )}
                  </div>
                  <div className="mt-6 md:mt-0">
                     <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl px-6 py-3">
                        <p className="text-white/80 text-sm">Teacher Panel</p>
                        <p className="text-white font-semibold">Academic Access</p>
                     </div>
                  </div>
               </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8 select-none">
               {statsCards.map((stat, index) => {
                  const IconComponent = stat.icon;

                  return (
                     <div
                        key={index}
                        className="backdrop-blur-2xl bg-white/10 border border-white/20 rounded-2xl p-6 hover:bg-white/15 transition-all duration-300 hover:scale-105"
                     >
                        <div className="flex items-center justify-center mb-4">
                           <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-white/10 backdrop-blur-sm">
                              <IconComponent className="w-6 h-6 text-white" />
                           </div>
                           {stats.loading && (
                              <div className="animate-pulse w-4 h-4 bg-white/30 rounded-full ml-2"></div>
                           )}
                        </div>
                        <div>
                           <p className="text-white/70 text-sm mb-1">{stat.label}</p>
                           <p className="text-white text-3xl font-bold mb-2">{stat.value}</p>
                           <p className="text-white/50 text-xs">{stat.description}</p>
                        </div>
                     </div>
                  );
               })}
            </div>

            {/* Management Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
               {dashboardCards.map((card, index) => {
                  const IconComponent = card.icon;

                  return (
                     <Link
                        key={index}
                        to={card.link}
                        className={`group relative backdrop-blur-2xl bg-gradient-to-br ${card.gradient} border ${card.borderColor} rounded-3xl p-8 hover:scale-105 transition-all duration-300 ${card.hoverGradient} hover:border-white/40 flex flex-col`}
                     >
                        <div className="relative z-10 flex-1 flex flex-col">
                           <div className="flex items-center justify-center mx-auto w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-sm mb-4">
                              <IconComponent className="w-8 h-8 text-white" />
                           </div>
                           <h3 className="text-xl font-bold text-white mb-4 group-hover:text-white transition-colors">
                              {card.title}
                           </h3>
                           <p className="text-white/80 mb-6 leading-relaxed text-sm flex-1">
                              {card.description}
                           </p>
                        </div>

                        {/* Fixed Access section at bottom */}
                        <div className="relative z-10 mt-auto pt-4">
                           <div className="flex items-center text-white font-medium">
                              <span>Access</span>
                              <svg
                                 className="w-5 h-5 ml-2 transform group-hover:translate-x-1 transition-transform"
                                 fill="none"
                                 stroke="currentColor"
                                 viewBox="0 0 24 24"
                              >
                                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                              </svg>
                           </div>
                        </div>

                        <div className="absolute inset-0 rounded-3xl bg-gradient-to-r from-white/5 via-transparent to-white/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                     </Link>
                  );
               })}
            </div>
         </div>
      </div>
   );
};

export default TeacherDashboard;
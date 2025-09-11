import React from 'react';
import { ArrowLeft, Play, FileText, User, Clock, HelpCircle, AlertTriangle, Shield, Eye, Shuffle, Timer } from 'lucide-react';

const ExamPreview = ({ exam, onStartExam, onNavigateBack }) => {
   return (
      <div className="py-12 px-6">
         <div className="max-w-4xl mx-auto">
            {/* Header */}
            <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-3xl p-4 mb-4">
               <div className="flex items-center space-x-4 mb-3">
                  <button
                     onClick={onNavigateBack}
                     className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-3 hover:bg-white/15 transition-all duration-300"
                  >
                     <ArrowLeft className="w-6 h-6 text-white" />
                  </button>
                  <div>
                     <h1 className="text-4xl md:text-4xl font-bold text-white mb-2 flex text-start">
                        {exam.title}
                     </h1>
                     <p className="text-white/70">Review exam details and instructions before starting</p>
                  </div>
               </div>
            </div>

            {/* Important Instructions */}
            <div className="backdrop-blur-2xl bg-gradient-to-r from-red-500/10 to-orange-500/10 border border-red-400/30 rounded-3xl p-8 mb-8">
               <div className="flex items-start space-x-4">
                  <div className="backdrop-blur-xl bg-red-500/20 border border-red-400/30 rounded-2xl p-3 flex-shrink-0">
                     <AlertTriangle className="w-8 h-8 text-red-300" />
                  </div>
                  <div className="flex-1">
                     <h2 className="text-2xl font-bold text-red-200 mb-4 flex text-start">Important Instructions - Read Carefully</h2>
                     <div className="space-y-4">
                        <ul className="text-red-100/80 text-sm space-y-2 list-disc pl-6 text-left">
                           <li>Exam will enter fullscreen mode automatically</li>
                           <li>Exiting fullscreen triggers security warnings</li>
                           <li>Timer shows actual remaining time</li>
                           <li>Auto-submit when time expires</li>
                           <li>Ensure stable internet connection</li>
                        </ul>
                     </div>
                  </div>
               </div>
            </div>

            {/* Exam Details Card */}
            <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-3xl overflow-hidden mb-8">
               <div className="p-6 border-b border-white/10">
                  <div className="flex items-center space-x-3">
                     <div className="backdrop-blur-xl bg-gradient-to-r from-purple-500/20 to-blue-500/20 border border-purple-400/30 rounded-2xl p-3">
                        <FileText className="w-6 h-6 text-purple-300" />
                     </div>
                     <h2 className="text-2xl font-bold text-white">Examination Details</h2>
                  </div>
               </div>

               <div className="p-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                     {/* Left Column */}
                     <div className="space-y-6">
                        <div className="flex items-start space-x-3">
                           <div className="backdrop-blur-xl bg-blue-500/20 border border-blue-400/30 rounded-xl p-2">
                              <FileText className="w-5 h-5 text-blue-300" />
                           </div>
                           <div>
                              <p className="text-white/80 text-sm font-medium mb-1">Subject</p>
                              <p className="text-white font-semibold text-lg">
                                 {exam.subject?.name} ({exam.subject?.code})
                              </p>
                           </div>
                        </div>

                        <div className="flex items-start space-x-3">
                           <div className="backdrop-blur-xl bg-green-500/20 border border-green-400/30 rounded-xl p-2">
                              <User className="w-5 h-5 text-green-300" />
                           </div>
                           <div>
                              <p className="text-white/80 text-sm font-medium mb-1">Instructor</p>
                              <p className="text-white font-semibold text-lg">
                                 {exam.teacher?.firstName} {exam.teacher?.lastName}
                              </p>
                           </div>
                        </div>
                     </div>

                     {/* Right Column */}
                     <div className="space-y-6">
                        <div className="flex items-start space-x-3">
                           <div className="backdrop-blur-xl bg-yellow-500/20 border border-yellow-400/30 rounded-xl p-2">
                              <Clock className="w-5 h-5 text-yellow-300" />
                           </div>
                           <div>
                              <p className="text-white/80 text-sm font-medium mb-1">Duration</p>
                              <p className="text-yellow-300 font-bold text-xl">
                                 {exam.duration} minutes
                              </p>
                           </div>
                        </div>

                        <div className="flex items-start space-x-3">
                           <div className="backdrop-blur-xl bg-purple-500/20 border border-purple-400/30 rounded-xl p-2">
                              <HelpCircle className="w-5 h-5 text-purple-300" />
                           </div>
                           <div>
                              <p className="text-white/80 text-sm font-medium mb-1">Total Questions</p>
                              <p className="text-purple-300 font-bold text-xl">
                                 {exam.questions.length}
                              </p>
                           </div>
                        </div>
                     </div>
                  </div>

                  {exam.description && (
                     <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-6 mb-8">
                        <div className="flex items-start space-x-3">
                           <div className="backdrop-blur-xl bg-gray-500/20 border border-gray-400/30 rounded-xl p-2">
                              <FileText className="w-5 h-5 text-gray-300" />
                           </div>
                           <div className="flex-1">
                              <p className="text-white/80 text-sm font-medium mb-2">Description</p>
                              <p className="text-white/90 leading-relaxed">{exam.description}</p>
                           </div>
                        </div>
                     </div>
                  )}

                  {/* Start Button */}
                  <div className="text-center">
                     <button
                        onClick={onStartExam}
                        className="backdrop-blur-xl bg-gradient-to-r from-green-500/20 to-emerald-500/20 hover:from-green-500/30 hover:to-emerald-500/30 border border-green-400/30 text-green-300 px-12 py-4 rounded-2xl font-semibold text-lg transition-all duration-300 flex items-center space-x-3 mx-auto"
                     >
                        <Play className="w-6 h-6" />
                        <span>Start Exam</span>
                     </button>
                     <p className="text-white/50 text-sm mt-3">
                        By clicking "Start Exam", you acknowledge that you have read and understood all instructions
                     </p>
                  </div>
               </div>
            </div>
         </div>
      </div>
   );
};

export default ExamPreview;
import React, { useState } from 'react';
import { BookOpen, ChevronDown, ChevronUp } from 'lucide-react';

const SubjectModal = ({
   showModal,
   editMode,
   name,
   setName,
   code,
   setCode,
   courseId,
   setCourseId,
   semester,
   setSemester,
   courses,
   loadingCreate,
   loadingUpdate,
   onSubmit,
   onClose
}) => {
   const [showCourseDropdown, setShowCourseDropdown] = useState(false);
   const [dropdownPosition, setDropdownPosition] = useState('down');

   // Prevent body scroll when modal is open
   React.useEffect(() => {
      if (showModal) {
         const originalStyle = window.getComputedStyle(document.body).overflow;
         document.body.style.overflow = 'hidden';

         return () => {
            document.body.style.overflow = originalStyle;
         };
      }
   }, [showModal]);

   if (!showModal) return null;

   const handleCourseSelect = (course) => {
      setCourseId(course._id);
      setShowCourseDropdown(false);
   };

   const handleDropdownToggle = (e) => {
      if (!showCourseDropdown) {
         const button = e.currentTarget;
         const rect = button.getBoundingClientRect();
         const viewportHeight = window.innerHeight;
         const spaceBelow = viewportHeight - rect.bottom;
         const spaceAbove = rect.top;

         const estimatedDropdownHeight = Math.min(courses.length * 70, 300) + 20;

         if (spaceBelow < estimatedDropdownHeight && spaceAbove > estimatedDropdownHeight) {
            setDropdownPosition('up');
         } else {
            setDropdownPosition('down');
         }
      }
      setShowCourseDropdown(!showCourseDropdown);
   };

   const selectedCourse = courses.find(c => c._id === courseId);

   const handleSubmit = (e) => {
      e.preventDefault();
      const subjectData = { name, code, courseId, semester: Number(semester) };
      onSubmit(subjectData);
   };

   return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-hidden">
         <div className="backdrop-blur-2xl bg-white/10 border border-white/20 rounded-3xl p-8 max-w-2xl w-full mx-4 relative max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-center w-16 h-16 mx-auto mb-6 rounded-full bg-purple-500/20 border border-purple-400/30">
               <BookOpen className="w-8 h-8 text-purple-400" />
            </div>
            <h3 className="text-2xl font-bold text-white text-center mb-8">
               {editMode ? 'Edit Subject' : 'Create New Subject'}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-6">
               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                     <label className="block text-white/80 text-sm font-medium mb-2">Subject Name</label>
                     <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                        className="w-full px-4 py-3 backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:border-purple-400/50 focus:bg-white/15 transition-all"
                        placeholder="Enter subject name"
                     />
                  </div>
                  <div>
                     <label className="block text-white/80 text-sm font-medium mb-2">Subject Code</label>
                     <input
                        type="text"
                        value={code}
                        onChange={(e) => setCode(e.target.value)}
                        required
                        className="w-full px-4 py-3 backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:border-purple-400/50 focus:bg-white/15 transition-all"
                        placeholder="e.g., MATH101"
                     />
                  </div>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                     <label className="block text-white/80 text-sm font-medium mb-2">Course</label>
                     <div className="relative">
                        <button
                           type="button"
                           onClick={handleDropdownToggle}
                           onBlur={() => {
                              setTimeout(() => setShowCourseDropdown(false), 150);
                           }}
                           className="w-full px-4 py-3 backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl text-white focus:outline-none focus:border-purple-400/50 focus:bg-white/15 transition-all text-left flex items-center justify-between"
                        >
                           <span className={selectedCourse ? "text-white" : "text-white/50"}>
                              {selectedCourse ? `${selectedCourse.name} (${selectedCourse.code})` : "Select a course"}
                           </span>
                           {showCourseDropdown ? <ChevronUp className="w-5 h-5 text-white/50" /> : <ChevronDown className="w-5 h-5 text-white/50" />}
                        </button>

                        {/* Course Dropdown */}
                        {showCourseDropdown && (
                           <div className={`absolute z-[9999] w-full backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl shadow-2xl max-h-72 overflow-y-auto ${dropdownPosition === 'up'
                              ? 'bottom-full mb-1'
                              : 'top-full mt-1'
                              }`}>
                              {courses.length === 0 ? (
                                 <div className="p-4 text-center">
                                    <p className="text-white/70 text-sm">Loading courses...</p>
                                 </div>
                              ) : (
                                 <div className="py-2">
                                    {courses.map((course) => (
                                       <button
                                          key={course._id}
                                          type="button"
                                          onMouseDown={() => handleCourseSelect(course)}
                                          className="w-full px-4 py-3 text-left hover:bg-white/10 transition-colors focus:outline-none focus:bg-white/10 border-b border-white/5 last:border-b-0"
                                       >
                                          <p className="text-white font-medium">
                                             {course.name}
                                          </p>
                                          <p className="text-white/60 text-sm">
                                             Code: {course.code}
                                          </p>
                                       </button>
                                    ))}
                                 </div>
                              )}
                           </div>
                        )}
                     </div>
                  </div>
                  <div>
                     <label className="block text-white/80 text-sm font-medium mb-2">Semester</label>
                     <input
                        type="number"
                        value={semester}
                        onChange={(e) => setSemester(e.target.value)}
                        required
                        min="1"
                        className="w-full px-4 py-3 backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:border-purple-400/50 focus:bg-white/15 transition-all"
                        placeholder="e.g., 1"
                     />
                  </div>
               </div>

               <div className="flex space-x-4 pt-4">
                  <button
                     type="button"
                     onClick={onClose}
                     className="flex-1 backdrop-blur-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white px-6 py-3 rounded-xl font-medium transition-all duration-300 cursor-pointer"
                  >
                     Cancel
                  </button>
                  <button
                     type="submit"
                     disabled={loadingCreate || loadingUpdate}
                     className="flex-1 backdrop-blur-xl bg-purple-500/20 hover:bg-purple-500/30 border border-purple-400/30 text-purple-300 px-6 py-3 rounded-xl font-medium transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  >
                     {loadingCreate || loadingUpdate ? 'Processing...' : editMode ? 'Update Subject' : 'Create Subject'}
                  </button>
               </div>
            </form>
         </div>
      </div>
   );
};

export default SubjectModal;
import React, { useState, useRef, useEffect } from 'react';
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
   const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0, width: 0, direction: 'down' });
   const dropdownRef = useRef(null);
   const buttonRef = useRef(null);

   React.useEffect(() => {
      if (showModal) {
         const originalStyle = window.getComputedStyle(document.body).overflow;
         document.body.style.overflow = 'hidden';

         return () => {
            document.body.style.overflow = originalStyle;
         };
      }
   }, [showModal]);

   // Handle clicking outside the dropdown to close it
   useEffect(() => {
      const handleClickOutside = (event) => {
         if (dropdownRef.current && !dropdownRef.current.contains(event.target) && 
             buttonRef.current && !buttonRef.current.contains(event.target)) {
            setShowCourseDropdown(false);
         }
      };

      if (showCourseDropdown) {
         document.addEventListener('mousedown', handleClickOutside);
         return () => {
            document.removeEventListener('mousedown', handleClickOutside);
         };
      }
   }, [showCourseDropdown]);

   if (!showModal) return null;

   const selectedCourse = courses.find(c => c._id === courseId);
   const maxSemester = selectedCourse ? (selectedCourse.durationYears * selectedCourse.semestersPerYear) : null;

   const handleSemesterIncrement = () => {
      const currentValue = parseInt(semester) || 0;
      const newValue = currentValue + 1;
      if (!maxSemester || newValue <= maxSemester) {
         setSemester(newValue.toString());
      }
   };

   const handleSemesterDecrement = () => {
      const currentValue = parseInt(semester) || 0;
      if (currentValue > 1) {
         setSemester((currentValue - 1).toString());
      }
   };

   const handleSemesterInputChange = (e) => {
      const value = e.target.value;
      if (value === '') {
         setSemester(value);
         return;
      }
      
      const numValue = parseInt(value);
      if (!isNaN(numValue) && numValue >= 1) {
         if (!maxSemester || numValue <= maxSemester) {
            setSemester(value);
         }
      }
   };

   const handleCourseSelect = (course) => {
      setCourseId(course._id);
      setShowCourseDropdown(false);
      
      // Reset semester if current value exceeds new course's max
      const newMaxSemester = course.durationYears * course.semestersPerYear;
      const currentSemesterValue = parseInt(semester) || 0;
      if (currentSemesterValue > newMaxSemester) {
         setSemester('1');
      }
   };

   const handleDropdownToggle = () => {
      if (!showCourseDropdown && buttonRef.current) {
         const rect = buttonRef.current.getBoundingClientRect();
         const viewportHeight = window.innerHeight;
         const spaceBelow = viewportHeight - rect.bottom;
         const spaceAbove = rect.top;
         const estimatedDropdownHeight = Math.min(courses.length * 70, 300) + 20;

         const direction = (spaceBelow < estimatedDropdownHeight && spaceAbove > estimatedDropdownHeight) ? 'up' : 'down';
         
         setDropdownPosition({
            top: direction === 'up' ? rect.top - estimatedDropdownHeight : rect.bottom + 4,
            left: rect.left,
            width: rect.width,
            direction
         });
      }
      setShowCourseDropdown(!showCourseDropdown);
   };

   const handleSubmit = (e) => {
      e.preventDefault();
      const subjectData = { name, code, courseId, semester: Number(semester) };
      onSubmit(subjectData);
   };

   return (
      <>
         <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-hidden">
            <div className="backdrop-blur-2xl bg-white/10 border border-white/20 rounded-3xl p-8 max-w-4xl w-full mx-4 relative max-h-[90vh] overflow-y-auto">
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
                              ref={buttonRef}
                              type="button"
                              onClick={handleDropdownToggle}
                              className="w-full px-4 py-3 backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl text-white focus:outline-none focus:border-purple-400/50 focus:bg-white/15 transition-all text-left flex items-center justify-between cursor-pointer"
                           >
                              <span className={selectedCourse ? "text-white" : "text-white/50"}>
                                 {selectedCourse ? `${selectedCourse.name} (${selectedCourse.code})` : "Select a course"}
                              </span>
                              <ChevronDown
                                 className={`w-5 h-5 text-white/50 transition-transform duration-200 ${showCourseDropdown ? 'rotate-180' : 'rotate-0'}`}
                              />
                           </button>
                        </div>
                     </div>
                     <div>
                        <label className="block text-white/80 text-sm font-medium mb-2">
                           Semester
                           {maxSemester && (
                              <span className="text-white/50 text-xs ml-2">(Max: {maxSemester})</span>
                           )}
                        </label>
                        <div className="relative">
                           <input
                              type="text"
                              value={semester}
                              onChange={handleSemesterInputChange}
                              required
                              className="w-full px-4 py-3 pr-12 backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:border-purple-400/50 focus:bg-white/15 transition-all"
                              placeholder={maxSemester ? `1-${maxSemester}` : "e.g., 1"}
                           />
                           <div className="absolute right-2 top-1/2 transform -translate-y-1/2 flex flex-col">
                              <button
                                 type="button"
                                 onClick={handleSemesterIncrement}
                                 disabled={maxSemester && parseInt(semester) >= maxSemester}
                                 className="px-1 py-0.5 hover:bg-white/10 rounded transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                              >
                                 <ChevronUp className="w-4 h-4 text-white/70 hover:text-white" />
                              </button>
                              <button
                                 type="button"
                                 onClick={handleSemesterDecrement}
                                 disabled={parseInt(semester) <= 1}
                                 className="px-1 py-0.5 hover:bg-white/10 rounded transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                              >
                                 <ChevronDown className="w-4 h-4 text-white/70 hover:text-white" />
                              </button>
                           </div>
                        </div>
                        {maxSemester && parseInt(semester) > maxSemester && (
                           <p className="text-red-400 text-xs mt-1">
                              Semester cannot exceed {maxSemester} for this course
                           </p>
                        )}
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
                        disabled={loadingCreate || loadingUpdate || (maxSemester && parseInt(semester) > maxSemester)}
                        className="flex-1 backdrop-blur-xl bg-purple-500/20 hover:bg-purple-500/30 border border-purple-400/30 text-purple-300 px-6 py-3 rounded-xl font-medium transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                     >
                        {loadingCreate || loadingUpdate ? 'Processing...' : editMode ? 'Update Subject' : 'Create Subject'}
                     </button>
                  </div>
               </form>
            </div>
         </div>

         {/* Course Dropdown - Positioned outside the modal to get proper blur */}
         {showCourseDropdown && (
            <div 
               ref={dropdownRef}
               className="fixed backdrop-blur-2xl bg-white/15 border border-white/30 rounded-xl shadow-2xl max-h-72 overflow-y-auto z-[60]"
               style={{
                  top: dropdownPosition.top,
                  left: dropdownPosition.left,
                  width: dropdownPosition.width
               }}
            >
               {courses.length === 0 ? (
                  <div className="p-4 text-center">
                     <p className="text-white/70 text-sm">Loading courses...</p>
                  </div>
               ) : (
                  <div className="py-2">
                     {courses.map((course) => (
                        <div
                           key={course._id}
                           onClick={() => handleCourseSelect(course)}
                           className="cursor-pointer w-full px-4 py-3 text-left hover:bg-white/20 transition-colors border-b border-white/10 last:border-b-0"
                        >
                           <p className="text-white font-medium">
                              {course.name}
                           </p>
                           <p className="text-white/60 text-sm">
                              Code: {course.code} • {course.durationYears} years • {course.semestersPerYear} sem/year
                           </p>
                        </div>
                     ))}
                  </div>
               )}
            </div>
         )}
      </>
   );
};

export default SubjectModal;
import React, { useState, useEffect, useCallback } from 'react';
import { BookOpen, User, ChevronUp, ChevronDown } from 'lucide-react';

const CourseFormModal = ({
   showModal,
   editMode = false,
   course = null,
   loading = false,
   userInfo,
   onSubmit,
   onCancel
}) => {
   const [name, setName] = useState('');
   const [code, setCode] = useState('');
   const [durationYears, setDurationYears] = useState('');
   const [semestersPerYear, setSemestersPerYear] = useState('');
   const [coordinator, setCoordinator] = useState('');
   const [coordinatorName, setCoordinatorName] = useState('');

   const [teachers, setTeachers] = useState([]);
   const [filteredTeachers, setFilteredTeachers] = useState([]);
   const [showTeacherDropdown, setShowTeacherDropdown] = useState(false);
   const [loadingTeachers, setLoadingTeachers] = useState(false);

   useEffect(() => {
      if (showModal) {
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
   }, [showModal]);

   const handleIncrement = () => {
      const currentValue = parseInt(durationYears) || 0;
      setDurationYears((currentValue + 1).toString());
   };

   const handleDecrement = () => {
      const currentValue = parseInt(durationYears) || 0;
      if (currentValue > 1) {
         setDurationYears((currentValue - 1).toString());
      }
   };

   const handleInputChange = (e) => {
      const value = e.target.value;
      // Allow empty string or valid numbers
      if (value === '' || (!isNaN(value) && parseInt(value) >= 1)) {
         setDurationYears(value);
      }
   };

   const handleSemestersIncrement = () => {
      const currentValue = parseInt(semestersPerYear) || 0;
      setSemestersPerYear((currentValue + 1).toString());
   };

   const handleSemestersDecrement = () => {
      const currentValue = parseInt(semestersPerYear) || 0;
      if (currentValue > 1) {
         setSemestersPerYear((currentValue - 1).toString());
      }
   };

   const handleSemestersInputChange = (e) => {
      const value = e.target.value;
      // Allow empty string or valid numbers
      if (value === '' || (!isNaN(value) && parseInt(value) >= 1)) {
         setSemestersPerYear(value);
      }
   };

   // Fetch teachers
   const fetchTeachers = useCallback(async () => {
      try {
         setLoadingTeachers(true);
         const response = await fetch('/api/users/teachers', {
            headers: {
               'Authorization': `Bearer ${userInfo.token}`,
               'Content-Type': 'application/json'
            }
         });

         if (response.ok) {
            const data = await response.json();
            const approvedTeachers = data.filter(teacher => teacher.registrationStatus === 'approved');
            setTeachers(approvedTeachers);
         } else {
            console.error('Failed to fetch teachers:', response.status, response.statusText);
         }
      } catch (error) {
         console.error('Error fetching teachers:', error);
      } finally {
         setLoadingTeachers(false);
      }
   }, [userInfo?.token]);

   useEffect(() => {
      if (showModal) {
         if (editMode && course) {
            setName(course.name || '');
            setCode(course.code || '');
            setDurationYears(course.durationYears || '');
            setSemestersPerYear(course.semestersPerYear || '');
            setCoordinator(course.coordinator?._id || '');
            setCoordinatorName(course.coordinator ? `${course.coordinator.firstName} ${course.coordinator.lastName}` : '');
         } else {
            // Reset form for create mode
            setName('');
            setCode('');
            setDurationYears('');
            setSemestersPerYear('');
            setCoordinator('');
            setCoordinatorName('');
         }
         setShowTeacherDropdown(false);
         fetchTeachers();
      }
   }, [showModal, editMode, course, fetchTeachers]);

   useEffect(() => {
      if (coordinatorName.trim() === '') {
         setFilteredTeachers([]);
         setShowTeacherDropdown(false);
      } else {
         const filtered = teachers.filter(teacher => {
            const fullName = `${teacher.firstName} ${teacher.lastName}`.toLowerCase();
            const teacherId = teacher.teacherId.toLowerCase();
            const email = teacher.contactEmail.toLowerCase();
            const searchLower = coordinatorName.toLowerCase();

            return fullName.includes(searchLower) ||
               teacherId.includes(searchLower) ||
               email.includes(searchLower);
         });
         setFilteredTeachers(filtered);

         const isExactMatch = filtered.some(teacher =>
            `${teacher.firstName} ${teacher.lastName}` === coordinatorName
         );

         if (!isExactMatch) {
            setShowTeacherDropdown(filtered.length > 0);
         }
      }
   }, [coordinatorName, teachers]);

   const handleTeacherSelect = (teacher) => {
      setCoordinator(teacher._id);
      setCoordinatorName(`${teacher.firstName} ${teacher.lastName}`);
      setShowTeacherDropdown(false);
   };

   const handleCoordinatorNameChange = (e) => {
      const value = e.target.value;
      setCoordinatorName(value);

      if (value === '') {
         setCoordinator('');
         setShowTeacherDropdown(false);
      } else {
         setShowTeacherDropdown(true);
      }
   };

   const handleSubmit = (e) => {
      e.preventDefault();
      const courseData = {
         name,
         code,
         durationYears: Number(durationYears),
         semestersPerYear: Number(semestersPerYear),
         coordinator: (coordinator && coordinatorName.trim() !== '') ? coordinator : null
      };

      if (editMode && course) {
         courseData._id = course._id;
      }

      onSubmit(courseData);
   };

   const handleCancel = () => {
      setShowTeacherDropdown(false);
      onCancel();
   };


   if (!showModal) return null;

   return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
         <div className="backdrop-blur-2xl bg-white/10 border border-white/20 rounded-3xl p-8 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto relative">
            <div className="flex items-center justify-center w-16 h-16 mx-auto mb-6 rounded-full bg-purple-500/20 border border-purple-400/30">
               <BookOpen className="w-8 h-8 text-purple-400" />
            </div>
            <h3 className="text-2xl font-bold text-white text-center mb-8">
               {editMode ? 'Edit Course' : 'Create New Course'}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-6">
               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                     <label className="block text-white/80 text-sm font-medium mb-2">Course Name</label>
                     <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                        className="w-full px-4 py-3 backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:border-purple-400/50 focus:bg-white/15 transition-all"
                        placeholder="Enter course name"
                     />
                  </div>
                  <div>
                     <label className="block text-white/80 text-sm font-medium mb-2">Course Code</label>
                     <input
                        type="text"
                        value={code}
                        onChange={(e) => setCode(e.target.value)}
                        required
                        className="w-full px-4 py-3 backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:border-purple-400/50 focus:bg-white/15 transition-all"
                        placeholder="e.g., CS101"
                     />
                  </div>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                     <label className="block text-white/80 text-sm font-medium mb-2">Duration (Years)</label>
                     <div className="relative">
                        <input
                           type="text"
                           value={durationYears}
                           onChange={handleInputChange}
                           required
                           className="w-full px-4 py-3 pr-12 backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:border-purple-400/50 focus:bg-white/15 transition-all"
                           placeholder="e.g., 4"
                        />
                        <div className="absolute right-2 top-1/2 transform -translate-y-1/2 flex flex-col">
                           <button
                              type="button"
                              onClick={handleIncrement}
                              className="px-1 py-0.5 hover:bg-white/10 rounded transition-all duration-200 cursor-pointer"
                           >
                              <ChevronUp className="w-4 h-4 text-white/70 hover:text-white" />
                           </button>
                           <button
                              type="button"
                              onClick={handleDecrement}
                              className="px-1 py-0.5 hover:bg-white/10 rounded transition-all duration-200 cursor-pointer"
                           >
                              <ChevronDown className="w-4 h-4 text-white/70 hover:text-white" />
                           </button>
                        </div>
                     </div>
                  </div>
                  <div>
                     <label className="block text-white/80 text-sm font-medium mb-2">Semesters per Year</label>
                     <div className="relative">
                        <input
                           type="text"
                           value={semestersPerYear}
                           onChange={handleSemestersInputChange}
                           required
                           className="w-full px-4 py-3 pr-12 backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:border-purple-400/50 focus:bg-white/15 transition-all"
                           placeholder="e.g., 2"
                        />
                        <div className="absolute right-2 top-1/2 transform -translate-y-1/2 flex flex-col">
                           <button
                              type="button"
                              onClick={handleSemestersIncrement}
                              className="px-1 py-0.5 hover:bg-white/10 rounded transition-all duration-200 cursor-pointer"
                           >
                              <ChevronUp className="w-4 h-4 text-white/70 hover:text-white" />
                           </button>
                           <button
                              type="button"
                              onClick={handleSemestersDecrement}
                              className="px-1 py-0.5 hover:bg-white/10 rounded transition-all duration-200 cursor-pointer"
                           >
                              <ChevronDown className="w-4 h-4 text-white/70 hover:text-white" />
                           </button>
                        </div>
                     </div>
                  </div>
               </div>

               <div className="relative">
                  <label className="block text-white/80 text-sm font-medium mb-2">Coordinator (Optional)</label>
                  <div className="relative">
                     <input
                        type="text"
                        value={coordinatorName}
                        onChange={handleCoordinatorNameChange}
                        onFocus={() => {
                           if (coordinatorName && filteredTeachers.length > 0) {
                              setShowTeacherDropdown(true);
                           }
                        }}
                        onBlur={() => {
                           setTimeout(() => setShowTeacherDropdown(false), 150);
                        }}
                        className="w-full px-4 py-3 backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:border-purple-400/50 focus:bg-white/15 transition-all"
                        placeholder="Start typing teacher name, ID, or email..."
                        autoComplete="off"
                     />
                     {showTeacherDropdown && (
                        <button
                           type="button"
                           onClick={() => setShowTeacherDropdown(!showTeacherDropdown)}
                           className="absolute right-3 top-1/2 transform -translate-y-1/2 text-white/50 hover:text-white transition-colors"
                        >
                           {showTeacherDropdown ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                        </button>
                     )}
                  </div>

                  {/* Teacher Dropdown */}
                  {showTeacherDropdown && (
                     <div className="absolute z-50 w-full mt-1 backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl shadow-2xl max-h-60 overflow-y-auto">
                        {loadingTeachers ? (
                           <div className="p-4 text-center">
                              <div className="animate-spin w-5 h-5 border-2 border-purple-400 border-t-transparent rounded-full mx-auto mb-2"></div>
                              <p className="text-white/70 text-sm">Loading teachers...</p>
                           </div>
                        ) : filteredTeachers.length > 0 ? (
                           <div className="py-2">
                              {filteredTeachers.map((teacher) => (
                                 <button
                                    key={teacher._id}
                                    type="button"
                                    onMouseDown={() => handleTeacherSelect(teacher)}
                                    className="w-full px-4 py-3 text-left hover:bg-white/10 transition-colors focus:outline-none focus:bg-white/10 border-b border-white/5 last:border-b-0"
                                 >
                                    <div className="flex items-center space-x-3">
                                       <div className="w-8 h-8 rounded-full bg-purple-500/20 border border-purple-400/30 flex items-center justify-center">
                                          <User className="w-4 h-4 text-purple-400" />
                                       </div>
                                       <div className="flex-1 min-w-0">
                                          <p className="text-white font-medium truncate">
                                             {teacher.firstName} {teacher.lastName}
                                          </p>
                                          <div className="flex items-center space-x-4 text-sm text-white/60">
                                             <span>ID: {teacher.teacherId}</span>
                                             <span className="truncate">{teacher.contactEmail}</span>
                                          </div>
                                          {teacher.department && (
                                             <p className="text-xs text-white/50 truncate">
                                                Dept: {teacher.department}
                                             </p>
                                          )}
                                       </div>
                                    </div>
                                 </button>
                              ))}
                           </div>
                        ) : (
                           <div className="p-4 text-center">
                              <p className="text-white/70 text-sm">No teachers found</p>
                              <p className="text-white/50 text-xs mt-1">Try adjusting your search</p>
                           </div>
                        )}
                     </div>
                  )}
               </div>

               {showTeacherDropdown && <div className="h-64"></div>}

               <div className="flex space-x-4 pt-4">
                  <button
                     type="button"
                     onClick={handleCancel}
                     className="flex-1 backdrop-blur-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white px-6 py-3 rounded-xl font-medium transition-all duration-300 cursor-pointer"
                  >
                     Cancel
                  </button>
                  <button
                     type="submit"
                     disabled={loading}
                     className="flex-1 backdrop-blur-xl bg-purple-500/20 hover:bg-purple-500/30 border border-purple-400/30 text-purple-300 px-6 py-3 rounded-xl font-medium transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  >
                     {loading ? 'Processing...' : editMode ? 'Update Course' : 'Create Course'}
                  </button>
               </div>
            </form>
         </div>
      </div>
   );
};

export default CourseFormModal;
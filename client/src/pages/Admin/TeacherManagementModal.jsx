import React, { useState, useEffect, useRef } from 'react';
import { UserPlus, UserMinus, User, Search } from 'lucide-react';

const TeacherManagementModal = ({
   showModal,
   subject,
   teachers,
   loadingAssign,
   loadingRemove,
   onAssignTeacher,
   onRemoveTeacher,
   onClose
}) => {
   const [selectedTeacherId, setSelectedTeacherId] = useState('');
   const [teacherSearchTerm, setTeacherSearchTerm] = useState('');
   const [isTeacherSearchOpen, setIsTeacherSearchOpen] = useState(false);
   const [showRemoveConfirm, setShowRemoveConfirm] = useState(false);
   const [teacherToRemove, setTeacherToRemove] = useState(null);
   const [searchDropdownPosition, setSearchDropdownPosition] = useState({ top: 0, left: 0, width: 0 });
   
   const searchInputRef = useRef(null);
   const searchDropdownRef = useRef(null);

   useEffect(() => {
      const handleClickOutside = (event) => {
         if (searchInputRef.current && !searchInputRef.current.contains(event.target) &&
             searchDropdownRef.current && !searchDropdownRef.current.contains(event.target)) {
            setIsTeacherSearchOpen(false);
         }
      };

      if (isTeacherSearchOpen) {
         document.addEventListener('mousedown', handleClickOutside);
         return () => document.removeEventListener('mousedown', handleClickOutside);
      }
   }, [isTeacherSearchOpen]);

   useEffect(() => {
      if (!showModal) {
         setSelectedTeacherId('');
         setTeacherSearchTerm('');
         setIsTeacherSearchOpen(false);
         setShowRemoveConfirm(false);
         setTeacherToRemove(null);
      }
   }, [showModal]);

   useEffect(() => {
      if (showModal) {
         const scrollY = window.scrollY;
         const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;

         const originalStyle = window.getComputedStyle(document.body);
         const originalPosition = originalStyle.position;
         const originalTop = originalStyle.top;
         const originalLeft = originalStyle.left;
         const originalRight = originalStyle.right;
         const originalOverflow = originalStyle.overflow;
         const originalWidth = originalStyle.width;
         const originalPaddingRight = originalStyle.paddingRight;

         document.body.style.position = 'fixed';
         document.body.style.top = `-${scrollY}px`;
         document.body.style.left = '0';
         document.body.style.right = '0';
         document.body.style.overflow = 'hidden';
         document.body.style.width = '100%';
         document.body.style.paddingRight = `${scrollbarWidth}px`;

         return () => {
            document.body.style.position = originalPosition;
            document.body.style.top = originalTop;
            document.body.style.left = originalLeft;
            document.body.style.right = originalRight;
            document.body.style.overflow = originalOverflow;
            document.body.style.width = originalWidth;
            document.body.style.paddingRight = originalPaddingRight;

            window.scrollTo(0, scrollY);
         };
      }
   }, [showModal]);

   if (!showModal || !subject) return null;

   const handleTeacherSelect = (teacher) => {
      setSelectedTeacherId(teacher._id);
      setTeacherSearchTerm(`${teacher.firstName} ${teacher.lastName} (${teacher.teacherId})`);
      setIsTeacherSearchOpen(false);
   };

   const handleTeacherSearchChange = (value) => {
      setTeacherSearchTerm(value);
      setSelectedTeacherId('');
      
      if (!isTeacherSearchOpen && searchInputRef.current) {
         const rect = searchInputRef.current.getBoundingClientRect();
         setSearchDropdownPosition({
            top: rect.bottom + 8,
            left: rect.left,
            width: rect.width
         });
      }
      setIsTeacherSearchOpen(true);
   };

   const handleSearchFocus = () => {
      if (searchInputRef.current) {
         const rect = searchInputRef.current.getBoundingClientRect();
         setSearchDropdownPosition({
            top: rect.bottom + 8,
            left: rect.left,
            width: rect.width
         });
      }
      setIsTeacherSearchOpen(true);
   };

   const getFilteredTeachers = () => {
      if (!teacherSearchTerm.trim()) return teachers;

      return teachers.filter(teacher => {
         const fullName = `${teacher.firstName} ${teacher.lastName}`.toLowerCase();
         const teacherId = teacher.teacherId?.toLowerCase() || '';
         const searchLower = teacherSearchTerm.toLowerCase();

         return fullName.includes(searchLower) || teacherId.includes(searchLower);
      });
   };

   const handleAssignTeacher = () => {
      if (selectedTeacherId) {
         onAssignTeacher(subject._id, selectedTeacherId);
      }
   };

   const openRemoveConfirm = (teacher) => {
      setTeacherToRemove(teacher);
      setShowRemoveConfirm(true);
   };

   const confirmRemoveTeacher = () => {
      if (teacherToRemove) {
         onRemoveTeacher(subject._id, teacherToRemove._id);
      }
   };

   const closeRemoveConfirm = () => {
      setShowRemoveConfirm(false);
      setTeacherToRemove(null);
   };

   return (
      <>
         {/* Main Teacher Management Modal */}
         <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="backdrop-blur-2xl bg-white/10 border border-white/20 rounded-3xl p-8 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
               <div className="flex items-center justify-center w-16 h-16 mx-auto mb-6 rounded-full bg-emerald-500/20 border border-emerald-400/30">
                  <UserPlus className="w-8 h-8 text-emerald-400" />
               </div>
               <h3 className="text-2xl font-bold text-white text-center mb-4">
                  Manage Teachers for "{subject.name}"
               </h3>

               <div className="space-y-6">
                  <div>
                     <label className="block text-white/80 text-sm font-medium mb-2">Search Teacher</label>
                     <div className="relative">
                        <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-white/50 pointer-events-none z-10" />
                        <input
                           ref={searchInputRef}
                           type="text"
                           value={teacherSearchTerm}
                           onChange={(e) => handleTeacherSearchChange(e.target.value)}
                           onFocus={handleSearchFocus}
                           placeholder="Search by teacher name or teacher ID..."
                           className="w-full pl-12 pr-4 py-3 backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl text-white placeholder-white/50 focus:outline-none focus:border-purple-400/50 focus:bg-white/15 transition-all"
                        />
                     </div>
                  </div>

                  <div className="flex space-x-4">
                     <button
                        onClick={handleAssignTeacher}
                        disabled={loadingAssign || loadingRemove || !selectedTeacherId}
                        className="flex-1 backdrop-blur-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/30 text-emerald-300 px-6 py-3 rounded-xl font-medium transition-all duration-300 disabled:opacity-50 cursor-pointer flex items-center justify-center space-x-2"
                     >
                        <UserPlus className="w-5 h-5" />
                        <span>Assign Teacher</span>
                     </button>
                  </div>

                  {/* Currently Assigned Teachers */}
                  <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-6">
                     <h4 className="text-lg font-semibold text-white mb-4 flex items-center space-x-2">
                        <User className="w-5 h-5 text-purple-400" />
                        <span>Currently Assigned Teachers</span>
                     </h4>
                     {subject.assignedTeachers && subject.assignedTeachers.length > 0 ? (
                        <div className="space-y-3">
                           {subject.assignedTeachers.map(teacher => (
                              <div key={teacher._id} className="flex items-center space-x-3 p-3 backdrop-blur-xl bg-white/5 border border-white/10 rounded-xl">
                                 <div className="w-10 h-10 rounded-full bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center">
                                    <User className="w-5 h-5 text-indigo-400" />
                                 </div>
                                 <div className="flex-1">
                                    <p className="text-white font-medium">{teacher.firstName} {teacher.lastName}</p>
                                    <p className="text-white/60 text-sm">ID: {teacher.teacherId}</p>
                                 </div>
                                 <div className="relative group">
                                    <button
                                       onClick={() => openRemoveConfirm(teacher)}
                                       disabled={loadingAssign || loadingRemove}
                                       className="backdrop-blur-xl bg-red-500/20 hover:bg-red-500/30 border border-red-400/30 text-red-300 w-10 h-10 rounded-xl font-medium transition-all duration-300 disabled:opacity-50 cursor-pointer flex items-center justify-center"
                                    >
                                       <UserMinus className="w-4 h-4" />
                                    </button>
                                    <div className="absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 px-3 py-2 backdrop-blur-xl bg-white/20 border border-white/20 text-white text-sm rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50">
                                       Remove Teacher
                                       <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-white/20"></div>
                                    </div>
                                 </div>
                              </div>
                           ))}
                        </div>
                     ) : (
                        <div className="text-center py-8">
                           <User className="w-12 h-12 text-white/30 mx-auto mb-3" />
                           <p className="text-white/70">No teachers assigned yet</p>
                           <p className="text-white/50 text-sm">Select a teacher above to assign them to this subject</p>
                        </div>
                     )}
                  </div>

                  <div className="flex space-x-4 pt-4">
                     <button
                        type="button"
                        onClick={onClose}
                        className="w-full backdrop-blur-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white px-6 py-3 rounded-xl font-medium transition-all duration-300 cursor-pointer"
                     >
                        Close
                     </button>
                  </div>
               </div>
            </div>
         </div>

         {/* Search Results Dropdown - Positioned outside modal for proper blur */}
         {isTeacherSearchOpen && (
            <div 
               ref={searchDropdownRef}
               className="fixed backdrop-blur-2xl bg-white/15 border border-white/30 rounded-2xl shadow-2xl max-h-60 overflow-y-auto z-[60]"
               style={{
                  top: searchDropdownPosition.top,
                  left: searchDropdownPosition.left,
                  width: searchDropdownPosition.width
               }}
            >
               <div className="p-2">
                  {getFilteredTeachers().length === 0 ? (
                     <div className="p-3 text-white/60 text-center">
                        {teacherSearchTerm.trim() ? 'No teachers found' : 'No verified teachers available'}
                     </div>
                  ) : (
                     getFilteredTeachers().map((teacher) => (
                        <div
                           key={teacher._id}
                           onClick={() => handleTeacherSelect(teacher)}
                           className="p-3 text-white rounded-xl cursor-pointer hover:bg-white/20 transition-all duration-200 flex items-center space-x-3"
                        >
                           <div className="w-8 h-8 rounded-full bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center">
                              <User className="w-4 h-4 text-indigo-400" />
                           </div>
                           <div className="flex-1">
                              <div className="font-medium text-left">{teacher.firstName} {teacher.lastName}</div>
                              <div className="text-sm text-white/60 text-left">ID: {teacher.teacherId}</div>
                           </div>
                        </div>
                     ))
                  )}
               </div>
            </div>
         )}

         {/* Remove Teacher Confirmation Modal */}
         {showRemoveConfirm && teacherToRemove && (
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[70] p-4">
               <div className="backdrop-blur-2xl bg-white/10 border border-white/20 rounded-3xl p-8 max-w-md w-full mx-4">
                  <div className="flex items-center justify-center w-16 h-16 mx-auto mb-6 rounded-full bg-red-500/20 border border-red-400/30">
                     <UserMinus className="w-8 h-8 text-red-400" />
                  </div>
                  <h3 className="text-2xl font-bold text-white text-center mb-4">Remove Teacher</h3>
                  <p className="text-white/80 text-center mb-2">
                     Are you sure you want to remove this teacher from the subject?
                  </p>
                  <div className="text-center mb-8 bg-white/10 rounded-lg p-4">
                     <p className="text-white font-medium">
                        {teacherToRemove.firstName} {teacherToRemove.lastName}
                     </p>
                     <p className="text-white/60 text-sm">ID: {teacherToRemove.teacherId}</p>
                     <p className="text-white/80 text-sm mt-2">
                        from "{subject?.name}"
                     </p>
                  </div>
                  <p className="text-red-300 text-sm text-center mb-8">
                     This teacher will no longer have access to this subject.
                  </p>
                  <div className="flex space-x-4">
                     <button
                        onClick={closeRemoveConfirm}
                        className="flex-1 backdrop-blur-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white px-6 py-3 rounded-xl font-medium transition-all duration-300 cursor-pointer"
                     >
                        Cancel
                     </button>
                     <button
                        onClick={confirmRemoveTeacher}
                        disabled={loadingRemove}
                        className="flex-1 backdrop-blur-xl bg-red-500/20 hover:bg-red-500/30 border border-red-400/30 text-red-300 px-6 py-3 rounded-xl font-medium transition-all duration-300 disabled:opacity-50 cursor-pointer"
                     >
                        {loadingRemove ? 'Removing...' : 'Remove Teacher'}
                     </button>
                  </div>
               </div>
            </div>
         )}
      </>
   );
};

export default TeacherManagementModal;
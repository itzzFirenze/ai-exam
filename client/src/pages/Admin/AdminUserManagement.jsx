import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { Users, Mail, Shield, CheckCircle, XCircle, Trash2, UserCheck, ArrowLeft, Search, Filter, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import { listUsers, deleteUser, verifyTeacher } from '../../redux/actions/userActions';
import { USER_DELETE_SUCCESS, TEACHER_VERIFY_SUCCESS } from '../../redux/constants/userConstants';

const AdminUserManagement = () => {
   const dispatch = useDispatch();
   const navigate = useNavigate();

   const [searchTerm, setSearchTerm] = useState('');
   const [filterRole, setFilterRole] = useState('all');
   const [showDeleteModal, setShowDeleteModal] = useState(false);
   const [showVerifyModal, setShowVerifyModal] = useState(false);
   const [selectedUserId, setSelectedUserId] = useState(null);
   const [selectedUserName, setSelectedUserName] = useState('');
   const [isDropdownOpen, setIsDropdownOpen] = useState(false);
   const [sortOrder, setSortOrder] = useState('none'); // 'none', 'asc', 'desc'

   const userLogin = useSelector((state) => state.userLogin);
   const { userInfo } = userLogin;

   const userList = useSelector((state) => state.userList);
   const { loading: loadingUsers, error: errorUsers, users } = userList;

   const userDelete = useSelector((state) => state.userDelete);
   const { loading: loadingDelete, error: errorDelete, success: successDelete } = userDelete;

   const teacherVerify = useSelector((state) => state.teacherVerify);
   const { loading: loadingVerify, error: errorVerify, success: successVerify } = teacherVerify;

   useEffect(() => {
      if (userInfo && userInfo.role === 'admin') {
         dispatch(listUsers());
      } else {
         navigate('/login');
      }

      if (successDelete || successVerify) {
         dispatch(listUsers());
         if (successDelete) { dispatch({ type: USER_DELETE_SUCCESS, payload: false }); }
         if (successVerify) { dispatch({ type: TEACHER_VERIFY_SUCCESS, payload: false }); }
      }
   }, [dispatch, navigate, userInfo, successDelete, successVerify]);

   const deleteHandler = (id, userName) => {
      setSelectedUserId(id);
      setSelectedUserName(userName);
      setShowDeleteModal(true);
   };

   const confirmDelete = () => {
      if (selectedUserId) {
         dispatch(deleteUser(selectedUserId));
         setShowDeleteModal(false);
         setSelectedUserId(null);
         setSelectedUserName('');
      }
   };

   const verifyTeacherHandler = (id, userName) => {
      setSelectedUserId(id);
      setSelectedUserName(userName);
      setShowVerifyModal(true);
   };

   const confirmVerify = () => {
      if (selectedUserId) {
         dispatch(verifyTeacher(selectedUserId));
         setShowVerifyModal(false);
         setSelectedUserId(null);
         setSelectedUserName('');
      }
   };

   const closeModals = () => {
      setShowDeleteModal(false);
      setShowVerifyModal(false);
      setSelectedUserId(null);
      setSelectedUserName('');
   };

   // Function to handle sorting toggle
   const handleSortToggle = () => {
      if (sortOrder === 'none') {
         setSortOrder('asc');
      } else if (sortOrder === 'asc') {
         setSortOrder('desc');
      } else {
         setSortOrder('none');
      }
   };

   // Function to get user's display name for sorting
   const getUserDisplayName = (user) => {
      if (user.role === "admin") {
         return "Admin";
      } else if (user.profile) {
         return `${user.profile.firstName} ${user.profile.lastName}`;
      } else {
         return user.email;
      }
   };

   // A function to handle custom dropdown item selection
   const handleRoleSelect = (role) => {
      setFilterRole(role);
      setIsDropdownOpen(false);
   };

   // Filter and sort users based on search term, role filter, and sort order
   const filteredAndSortedUsers = users?.filter(user => {
      const matchesSearch = user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
         (user.profile?.firstName + ' ' + user.profile?.lastName).toLowerCase().includes(searchTerm.toLowerCase());
      const matchesRole = filterRole === 'all' || user.role === filterRole;
      return matchesSearch && matchesRole;
   }).sort((a, b) => {
      if (sortOrder === 'none') return 0;
      
      const nameA = getUserDisplayName(a).toLowerCase();
      const nameB = getUserDisplayName(b).toLowerCase();
      
      if (sortOrder === 'asc') {
         return nameA.localeCompare(nameB);
      } else {
         return nameB.localeCompare(nameA);
      }
   }) || [];

   const getRoleIcon = (role) => {
      switch (role) {
         case 'admin': return Shield;
         case 'teacher': return UserCheck;
         case 'student': return Users;
         default: return Users;
      }
   };

   const getRoleBadgeStyle = (role) => {
      switch (role) {
         case 'admin': return 'bg-red-500/20 text-red-300 border-red-400/30';
         case 'teacher': return 'bg-blue-500/20 text-blue-300 border-blue-400/30';
         case 'student': return 'bg-green-500/20 text-green-300 border-green-400/30';
         default: return 'bg-gray-500/20 text-gray-300 border-gray-400/30';
      }
   };

   // A mapping to get the display name for the selected role
   const getRoleDisplayName = (role) => {
      switch (role) {
         case 'all': return 'All Roles';
         case 'admin': return 'Admins';
         case 'teacher': return 'Teachers';
         case 'student': return 'Students';
         default: return 'All Roles';
      }
   };

   // Function to get sort icon
   const getSortIcon = () => {
      switch (sortOrder) {
         case 'asc': return ArrowUp;
         case 'desc': return ArrowDown;
         default: return ArrowUpDown;
      }
   };

   return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 py-36 px-6 font-inter">
         <div className="max-w-7xl mx-auto">
            {/* Header Section */}
            <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-3xl p-8 mb-8">
               <div className="flex flex-col md:flex-row items-start md:items-center justify-between">
                  <div className="flex items-center space-x-4">
                     <Link
                        to="/admin/dashboard"
                        className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-3 hover:bg-white/15 transition-all duration-300"
                     >
                        <ArrowLeft className="w-6 h-6 text-white" />
                     </Link>
                     <div>
                        <h1 className="text-4xl md:text-5xl font-bold text-white mb-2">
                           User Management
                        </h1>
                        <p className="text-white/70">Manage all users, teachers, and students</p>
                     </div>
                  </div>
                  <div className="mt-6 md:mt-0 flex items-center space-x-4">
                     <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl px-6 py-3">
                        <p className="text-white/80 text-sm">Total Users</p>
                        <p className="text-white font-semibold text-xl">{users?.length || 0}</p>
                     </div>
                  </div>
               </div>
            </div>

            {/* Error/Loading Messages */}
            {(errorDelete || errorVerify || errorUsers) && (
               <div className="backdrop-blur-2xl bg-red-500/10 border border-red-400/30 rounded-2xl p-6 mb-8">
                  <div className="flex items-center space-x-3">
                     <XCircle className="w-6 h-6 text-red-400" />
                     <div>
                        <p className="text-red-300 font-semibold">Error</p>
                        <p className="text-red-200">{errorDelete || errorVerify || errorUsers}</p>
                     </div>
                  </div>
               </div>
            )}

            {(loadingDelete || loadingVerify) && (
               <div className="backdrop-blur-2xl bg-blue-500/10 border border-blue-400/30 rounded-2xl p-6 mb-8">
                  <div className="flex items-center space-x-3">
                     <div className="animate-spin w-6 h-6 border-2 border-blue-400 border-t-transparent rounded-full"></div>
                     <p className="text-blue-300">
                        {loadingDelete && 'Deleting user...'}
                        {loadingVerify && 'Verifying teacher...'}
                     </p>
                  </div>
               </div>
            )}

            {/* Search and Filter Controls - Given a higher z-index */}
            <div className="relative z-20 backdrop-blur-2xl bg-white/5 border border-white/10 rounded-3xl p-6 mb-8">
               <div className="flex flex-col md:flex-row gap-4">
                  <div className="flex-1 relative">
                     <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-white/50" />
                     <input
                        type="text"
                        placeholder="Search by email or name..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-12 pr-4 py-3 backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl text-white placeholder-white/50 focus:outline-none focus:border-purple-400/50 focus:bg-white/15 transition-all"
                     />
                  </div>
                  {/* Custom Dropdown for Filter Role */}
                  <div className="relative min-w-[180px] z-30">
                     <Filter className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-white/50 pointer-events-none z-10" />
                     <button
                        type="button"
                        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                        className="w-full pl-12 pr-10 py-3 text-left backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl text-white focus:outline-none focus:border-purple-400/50 focus:bg-white/15 transition-all appearance-none cursor-pointer"
                     >
                        {getRoleDisplayName(filterRole)}
                     </button>
                     {/* Custom dropdown arrow */}
                     <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
                        <svg className="w-5 h-5 text-white/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                     </div>
                     {/* Dropdown Menu - Fixed backdrop blur */}
                     {isDropdownOpen && (
                        <div className="absolute top-full mt-2 w-full z-50">
                           <div className="backdrop-blur-xl backdrop-saturate-150 bg-white/20 border border-white/30 rounded-2xl p-2 shadow-2xl">
                              <div
                                 onClick={() => handleRoleSelect('all')}
                                 className="p-3 text-white rounded-xl cursor-pointer hover:bg-white/20 transition-all duration-200"
                              >
                                 All Roles
                              </div>
                              <div
                                 onClick={() => handleRoleSelect('admin')}
                                 className="p-3 text-white rounded-xl cursor-pointer hover:bg-white/20 transition-all duration-200"
                              >
                                 Admins
                              </div>
                              <div
                                 onClick={() => handleRoleSelect('teacher')}
                                 className="p-3 text-white rounded-xl cursor-pointer hover:bg-white/20 transition-all duration-200"
                              >
                                 Teachers
                              </div>
                              <div
                                 onClick={() => handleRoleSelect('student')}
                                 className="p-3 text-white rounded-xl cursor-pointer hover:bg-white/20 transition-all duration-200"
                              >
                                 Students
                              </div>
                           </div>
                        </div>
                     )}
                  </div>
               </div>
            </div>

            {/* Users Table - Given a lower z-index to be behind the search bar */}
            {loadingUsers ? (
               <div className="relative z-10 backdrop-blur-2xl bg-white/5 border border-white/10 rounded-3xl p-8">
                  <div className="flex items-center justify-center space-x-3">
                     <div className="animate-spin w-8 h-8 border-2 border-purple-400 border-t-transparent rounded-full"></div>
                     <p className="text-white text-lg">Loading users...</p>
                  </div>
               </div>
            ) : (
               <div className="relative z-10 backdrop-blur-2xl bg-white/5 border border-white/10 rounded-3xl overflow-hidden">
                  <div className="overflow-x-auto">
                     <table className="w-full">
                        <thead className="bg-white/10 border-b border-white/20">
                           <tr>
                              <th className="text-center p-6 text-white font-semibold align-middle">
                                 <div className="flex items-center justify-center space-x-2">
                                    <span>Full Name</span>
                                    <button
                                       onClick={handleSortToggle}
                                       className="ml-2 p-1 rounded-lg hover:bg-white/10 transition-all duration-200"
                                       title={`Sort ${sortOrder === 'none' ? 'A-Z' : sortOrder === 'asc' ? 'Z-A' : 'None'}`}
                                    >
                                       {React.createElement(getSortIcon(), { 
                                          className: `w-4 h-4 ${sortOrder !== 'none' ? 'text-purple-400' : 'text-white/60'}` 
                                       })}
                                    </button>
                                 </div>
                              </th>
                              <th className="text-center p-6 text-white font-semibold align-middle">User</th>
                              <th className="text-center p-6 text-white font-semibold align-middle">Role</th>
                              <th className="text-center p-6 text-white font-semibold align-middle">Status</th>
                              <th className="text-center pr-8 pl-6 py-6 text-white font-semibold align-middle">Actions</th>
                           </tr>
                        </thead>
                        <tbody>
                           {filteredAndSortedUsers.map((user, index) => {
                              const RoleIcon = getRoleIcon(user.role);

                              return (
                                 <tr
                                    key={user._id}
                                    className={`border-b border-white/10 hover:bg-white/5 transition-colors align-middle ${index % 2 === 0 ? 'bg-white/2' : ''
                                       }`}
                                 >
                                    <td className="p-6 align-middle text-center">
                                       <span className="text-white">
                                          {getUserDisplayName(user) === user.email ? (
                                             <span className="text-white/50">Not provided</span>
                                          ) : (
                                             getUserDisplayName(user)
                                          )}
                                       </span>
                                    </td>
                                    <td className="p-6 align-middle">
                                       <div className="flex items-center justify-center space-x-4">
                                          <div className="w-12 h-12 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center">
                                             <span className="text-white font-bold">
                                                {user.email?.charAt(0).toUpperCase()}
                                             </span>
                                          </div>
                                          <div>
                                             <p className="text-white font-medium">{user.email}</p>
                                             <p className="text-white/50 text-sm">ID: {user._id.slice(-8)}</p>
                                          </div>
                                       </div>
                                    </td>
                                    <td className="p-6 align-middle text-center">
                                       <div className={`inline-flex items-center space-x-2 px-3 py-1 rounded-full border ${getRoleBadgeStyle(user.role)}`}>
                                          <RoleIcon className="w-4 h-4" />
                                          <span className="capitalize font-medium">{user.role}</span>
                                       </div>
                                    </td>
                                    <td className="p-6 align-middle text-center">
                                       {user.role === 'teacher' ? (
                                          <div className={`inline-flex items-center space-x-2 px-3 py-1 rounded-full border ${user.isVerified
                                             ? 'bg-green-500/20 text-green-300 border-green-400/30'
                                             : 'bg-yellow-500/20 text-yellow-300 border-yellow-400/30'
                                             }`}>
                                             {user.isVerified ? (
                                                <>
                                                   <CheckCircle className="w-4 h-4" />
                                                   <span>Verified</span>
                                                </>
                                             ) : (
                                                <>
                                                   <XCircle className="w-4 h-4" />
                                                   <span>Pending</span>
                                                </>
                                             )}
                                          </div>
                                       ) : (
                                          <span className="text-white/50">N/A</span>
                                       )}
                                    </td>
                                    <td className="p-6 align-middle">
                                       <div className="flex items-center justify-center space-x-2">
                                          {user.role === 'teacher' && !user.isVerified && (
                                             <button
                                                onClick={() => verifyTeacherHandler(user._id, user.profile ? `${user.profile.firstName} ${user.profile.lastName}` : user.email)}
                                                disabled={loadingVerify}
                                                className="backdrop-blur-xl bg-green-500/20 hover:bg-green-500/30 border border-green-400/30 text-green-300 px-4 py-2 rounded-xl font-medium transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2 cursor-pointer"
                                             >
                                                <UserCheck className="w-4 h-4" />
                                                <span>Verify</span>
                                             </button>
                                          )}
                                          {user.role !== 'admin' && (
                                             <button
                                                onClick={() => deleteHandler(user._id, user.profile ? `${user.profile.firstName} ${user.profile.lastName}` : user.email)}
                                                disabled={loadingDelete}
                                                className="backdrop-blur-xl bg-red-500/20 hover:bg-red-500/30 border border-red-400/30 text-red-300 px-4 py-2 rounded-xl font-medium transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2 cursor-pointer"
                                             >
                                                <Trash2 className="w-4 h-4" />
                                                <span>Delete</span>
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

                  {filteredAndSortedUsers.length === 0 && (
                     <div className="p-12 text-center">
                        <Users className="w-16 h-16 text-white/30 mx-auto mb-4" />
                        <p className="text-white/70 text-lg">No users found</p>
                        <p className="text-white/50">Try adjusting your search or filter criteria</p>
                     </div>
                  )}
               </div>
            )}
         </div>

         {/* Delete Confirmation Modal */}
         {showDeleteModal && (
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
               <div className="backdrop-blur-2xl bg-white/10 border border-white/20 rounded-3xl p-8 max-w-md w-full mx-4 animate-in fade-in zoom-in-95 duration-300">
                  <div className="flex items-center justify-center w-16 h-16 mx-auto mb-6 rounded-full bg-red-500/20 border border-red-400/30">
                     <Trash2 className="w-8 h-8 text-red-400" />
                  </div>
                  <h3 className="text-2xl font-bold text-white text-center mb-4">Delete User</h3>
                  <p className="text-white/80 text-center mb-2">
                     Are you sure you want to delete this user?
                  </p>
                  <p className="text-white font-medium text-center mb-8 bg-white/10 rounded-lg p-3">
                     {selectedUserName}
                  </p>
                  <p className="text-red-300 text-sm text-center mb-8">
                     This action cannot be undone.
                  </p>
                  <div className="flex space-x-4">
                     <button
                        onClick={closeModals}
                        className="flex-1 backdrop-blur-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white px-6 py-3 rounded-xl font-medium transition-all duration-300 cursor-pointer"
                     >
                        Cancel
                     </button>
                     <button
                        onClick={confirmDelete}
                        disabled={loadingDelete}
                        className="flex-1 backdrop-blur-xl bg-red-500/20 hover:bg-red-500/30 border border-red-400/30 text-red-300 px-6 py-3 rounded-xl font-medium transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                     >
                        {loadingDelete ? 'Deleting...' : 'Delete'}
                     </button>
                  </div>
               </div>
            </div>
         )}

         {/* Verify Teacher Modal */}
         {showVerifyModal && (
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
               <div className="backdrop-blur-2xl bg-white/10 border border-white/20 rounded-3xl p-8 max-w-md w-full mx-4 animate-in fade-in zoom-in-95 duration-300">
                  <div className="flex items-center justify-center w-16 h-16 mx-auto mb-6 rounded-full bg-green-500/20 border border-green-400/30">
                     <UserCheck className="w-8 h-8 text-green-400" />
                  </div>
                  <h3 className="text-2xl font-bold text-white text-center mb-4">Verify Teacher</h3>
                  <p className="text-white/80 text-center mb-2">
                     Are you sure you want to verify this teacher?
                  </p>
                  <p className="text-white font-medium text-center mb-8 bg-white/10 rounded-lg p-3">
                     {selectedUserName}
                  </p>
                  <p className="text-green-300 text-sm text-center mb-8">
                     This will grant them full teacher privileges.
                  </p>
                  <div className="flex space-x-4">
                     <button
                        onClick={closeModals}
                        className="flex-1 backdrop-blur-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white px-6 py-3 rounded-xl font-medium transition-all duration-300 cursor-pointer"
                     >
                        Cancel
                     </button>
                     <button
                        onClick={confirmVerify}
                        disabled={loadingVerify}
                        className="flex-1 backdrop-blur-xl bg-green-500/20 hover:bg-green-500/30 border border-green-400/30 text-green-300 px-6 py-3 rounded-xl font-medium transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                     >
                        {loadingVerify ? 'Verifying...' : 'Verify'}
                     </button>
                  </div>
               </div>
            </div>
         )}
      </div>
   );
};

export default AdminUserManagement;
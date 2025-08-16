import React, { useEffect, useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { Users, ChevronDown, Shield, CheckCircle, XCircle, Trash2, UserCheck, ArrowLeft, Search, Filter, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import {
   listUsers,
   deleteUser,
   verifyTeacher
} from '../../redux/actions/userActions';
import {
   USER_DELETE_RESET,
   TEACHER_VERIFY_RESET
} from '../../redux/constants/userConstants';
import DeleteConfirmationModal from './DeleteConfirmationModal';
import VerifyTeacherModal from './VerifyTeacherModal';
import Toast from '../../components/Toast';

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
   const [sortOrder, setSortOrder] = useState('latest');
   const [visibleToast, setVisibleToast] = useState(null);
   const [hasPerformedAction, setHasPerformedAction] = useState(false); // Add this state

   const userLogin = useSelector((state) => state.userLogin);
   const { userInfo } = userLogin;

   const userList = useSelector((state) => state.userList);
   const { loading: loadingUsers, users } = userList;

   const userDelete = useSelector((state) => state.userDelete);
   const { loading: loadingDelete, error: errorDelete, success: successDelete } = userDelete;

   const teacherVerify = useSelector((state) => state.teacherVerify);
   const { loading: loadingVerify, error: errorVerify, success: successVerify } = teacherVerify;

   const showToast = useCallback((type, title, message) => {
      setVisibleToast({ type, title, message });
      setTimeout(() => {
         setVisibleToast(null);
      }, 2000);
   }, []);

   useEffect(() => {
      if (userInfo && userInfo.role === 'admin') {
         dispatch(listUsers());
         dispatch({ type: USER_DELETE_RESET });
         dispatch({ type: TEACHER_VERIFY_RESET });
      } else {
         navigate('/login');
      }
   }, [dispatch, navigate, userInfo]);

   useEffect(() => {
      return () => {
         dispatch({ type: USER_DELETE_RESET });
         dispatch({ type: TEACHER_VERIFY_RESET });
      };
   }, [dispatch]);

   useEffect(() => {
      if (successDelete) {
         setShowDeleteModal(false);
         setSelectedUserId(null);
         setSelectedUserName('');
         dispatch(listUsers());
         if (hasPerformedAction) {
            showToast('success', 'User Deleted Successfully');
            setHasPerformedAction(false);
         }
         dispatch({ type: USER_DELETE_RESET });
      }

      if (errorDelete) {
         if (hasPerformedAction) {
            showToast('error', 'Failed to Delete User', errorDelete);
            setHasPerformedAction(false);
         }
         dispatch({ type: USER_DELETE_RESET });
      }
   }, [successDelete, errorDelete, hasPerformedAction, dispatch, showToast]);

   useEffect(() => {
      if (successVerify) {
         setShowVerifyModal(false);
         setSelectedUserId(null);
         setSelectedUserName('');
         dispatch(listUsers());
         if (hasPerformedAction) {
            showToast('success', 'Teacher Verified Successfully');
            setHasPerformedAction(false);
         }
         dispatch({ type: TEACHER_VERIFY_RESET });
      }

      if (errorVerify) {
         if (hasPerformedAction) {
            showToast('error', 'Failed to Verify Teacher', errorVerify);
            setHasPerformedAction(false);
         }
         dispatch({ type: TEACHER_VERIFY_RESET });
      }
   }, [successVerify, errorVerify, hasPerformedAction, dispatch, showToast]);

   const deleteHandler = (id, userName) => {
      setSelectedUserId(id);
      setSelectedUserName(userName);
      setShowDeleteModal(true);
   };

   const confirmDelete = () => {
      if (selectedUserId) {
         setHasPerformedAction(true);
         dispatch(deleteUser(selectedUserId));
      }
   };

   const verifyTeacherHandler = (id, userName) => {
      setSelectedUserId(id);
      setSelectedUserName(userName);
      setShowVerifyModal(true);
   };

   const confirmVerify = () => {
      if (selectedUserId) {
         setHasPerformedAction(true);
         dispatch(verifyTeacher(selectedUserId));
      }
   };

   const closeModals = () => {
      setShowDeleteModal(false);
      setShowVerifyModal(false);
      setSelectedUserId(null);
      setSelectedUserName('');
   };

   const handleSortToggle = () => {
      if (sortOrder === 'latest') {
         setSortOrder('asc');
      } else if (sortOrder === 'asc') {
         setSortOrder('desc');
      } else {
         setSortOrder('latest');
      }
   };

   const getUserDisplayName = (user) => {
      if (user.role === "admin") {
         return "Admin";
      } else if (user.profile) {
         return `${user.profile.firstName} ${user.profile.lastName}`;
      } else {
         return user.email;
      }
   };

   const handleRoleSelect = (role) => {
      setFilterRole(role);
      setIsDropdownOpen(false);
   };

   const filteredAndSortedUsers = users?.filter(user => {
      const matchesSearch = user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
         (user.profile?.firstName + ' ' + user.profile?.lastName).toLowerCase().includes(searchTerm.toLowerCase());
      const matchesRole = filterRole === 'all' || user.role === filterRole;
      return matchesSearch && matchesRole;
   }).sort((a, b) => {
      if (sortOrder === 'latest') {
         const dateA = new Date(a.createdAt || a._id);
         const dateB = new Date(b.createdAt || b._id);
         return dateB - dateA;
      }

      const nameA = getUserDisplayName(a).toLowerCase();
      const nameB = getUserDisplayName(b).toLowerCase();

      if (sortOrder === 'asc') {
         return nameA.localeCompare(nameB);
      } else if (sortOrder === 'desc') {
         return nameB.localeCompare(nameA);
      }

      return 0;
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

   const getRoleDisplayName = (role) => {
      switch (role) {
         case 'all': return 'All Roles';
         case 'admin': return 'Admins';
         case 'teacher': return 'Teachers';
         case 'student': return 'Students';
         default: return 'All Roles';
      }
   };

   const getSortIcon = () => {
      switch (sortOrder) {
         case 'latest': return ArrowUpDown;
         case 'asc': return ArrowUp;
         case 'desc': return ArrowDown;
         default: return ArrowUpDown;
      }
   };

   const getSortTitle = () => {
      switch (sortOrder) {
         case 'latest': return 'Sort A-Z';
         case 'asc': return 'Sort Z-A';
         case 'desc': return 'Sort by Latest';
         default: return 'Sort by Latest';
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
            {visibleToast && (
               <Toast
                  type={visibleToast.type}
                  title={visibleToast.title}
                  message={visibleToast.message}
                  onClose={() => setVisibleToast(null)}
               />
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

            {/* Search and Filter Controls */}
            <div className="relative z-20 backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl p-6 mb-8">
               <div className="flex flex-col md:flex-row gap-4">
                  <div className="flex-1 relative">
                     <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-white/50 z-10 pointer-events-none" />
                     <input
                        type="text"
                        placeholder="Search by email or name..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-12 pr-4 py-3 backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl text-white placeholder-white/50 focus:outline-none focus:border-purple-400/50 focus:bg-white/15 transition-all relative z-0"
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
                        <ChevronDown
                           className={`w-5 h-5 text-white/60 transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : 'rotate-0'}`}
                        />
                     </div>
                     {/* Dropdown Menu */}
                     {isDropdownOpen && (
                        <div className="absolute top-full mt-2 w-full z-50">
                           <div className="bg-white/20 backdrop-blur-xl border border-white/30 rounded-2xl p-2 shadow-2xl">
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

            {/* Users Table */}
            {loadingUsers ? (
               <div className="backdrop-blur-2xl bg-white/5 border border-white/10 rounded-3xl p-8">
                  <div className="flex items-center justify-center space-x-3">
                     <div className="animate-spin w-8 h-8 border-2 border-purple-400 border-t-transparent rounded-full"></div>
                     <p className="text-white text-lg">Loading Users...</p>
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
                                       title={getSortTitle()}
                                    >
                                       {React.createElement(getSortIcon(), {
                                          className: `w-4 h-4 ${sortOrder !== 'latest' ? 'text-white/60' : 'text-white/60'}`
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
                                          <div>
                                             <p className="text-white font-medium">{user.email}</p>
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

                  {
                     filteredAndSortedUsers.length === 0 && (
                        <div className="p-12 text-center">
                           <Users className="w-16 h-16 text-white/30 mx-auto mb-4" />
                           <p className="text-white/70 text-lg">No users found</p>
                           <p className="text-white/50">Try adjusting your search or filter criteria</p>
                        </div>
                     )
                  }
               </div>
            )}
         </div>

         {/* Delete Confirmation Modal */}
         <DeleteConfirmationModal
            showModal={showDeleteModal}
            title="Delete User"
            message="Are you sure you want to delete this user?"
            itemName={selectedUserName}
            warningText="This action cannot be undone."
            confirmText="Delete"
            cancelText="Cancel"
            loading={loadingDelete}
            onConfirm={confirmDelete}
            onCancel={closeModals}
         />

         {/* Verify Teacher Modal */}
         <VerifyTeacherModal
            isOpen={showVerifyModal}
            onClose={closeModals}
            onConfirm={confirmVerify}
            teacherName={selectedUserName}
            isLoading={loadingVerify}
         />
      </div>
   );
};

export default AdminUserManagement;
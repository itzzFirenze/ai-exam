import React from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';

const AdminDashboard = () => {
  const userLogin = useSelector((state) => state.userLogin);
  const { userInfo } = userLogin;

  return (
    <div className='py-36'>
      <h1>Admin Dashboard</h1>
      {userInfo && <p>Welcome, {userInfo.email}!</p>}
      <p>This is the admin panel. Here you can manage users, courses, subjects, etc.</p>
      <ul>
        <li><Link to="/admin/dashboard/users">Manage Users</Link></li>
        <li><Link to="/admin/dashboard/courses">Manage Courses</Link></li>
        <li><Link to="/admin/dashboard/subjects">Manage Subjects</Link></li>
      </ul>
    </div>
  );
};

export default AdminDashboard;
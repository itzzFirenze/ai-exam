import React from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';

const AdminDashboard = () => {
  const userLogin = useSelector((state) => state.userLogin);
  const { userInfo } = userLogin;

  return (
    <div>
      <h1>Admin Dashboard</h1>
      {userInfo && <p>Welcome, {userInfo.email}!</p>}
      <p>This is the admin panel. Here you can manage users, courses, subjects, etc.</p>
      {/* Add admin specific links */}
      <ul>
        <li><Link to="/admin/users">Manage Users</Link></li>
        <li><Link to="/admin/courses">Manage Courses</Link></li>
        <li><Link to="/admin/subjects">Manage Subjects</Link></li>
        {/* ... other admin links */}
      </ul>
    </div>
  );
};

export default AdminDashboard;
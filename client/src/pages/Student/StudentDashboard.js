import React from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';

const StudentDashboard = () => {
  const userLogin = useSelector((state) => state.userLogin);
  const { userInfo } = userLogin;

  return (
    <div>
      <h1>Student Dashboard</h1>
      {userInfo && <p>Welcome, {userInfo.profile.firstName} {userInfo.profile.lastName}!</p>}
      <p>View your allocated exams and results here.</p>
      {/* Add student specific links */}
      <ul>
        <li><Link to="/student/my-exams">My Allocated Exams</Link></li>
        <li><Link to="/student/my-results">My Results</Link></li>
        {/* ... other student links */}
      </ul>
    </div>
  );
};

export default StudentDashboard;
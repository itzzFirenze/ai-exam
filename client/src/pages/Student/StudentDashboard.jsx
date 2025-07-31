import React from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';

const StudentDashboard = () => {
  const userLogin = useSelector((state) => state.userLogin);
  const { userInfo } = userLogin;

  return (
    <div className="py-36">
      <h1>Student Dashboard</h1>
      {userInfo && <p>Welcome, {userInfo.profile.firstName} {userInfo.profile.lastName}!</p>}
      <p>View your allocated exams and results here.</p>
      <ul>
        <li><Link to="/student/dashboard/my-subjects">My Subjects</Link></li>
        <li><Link to="/student/dashboard/my-exams">My Allocated Exams</Link></li>
        <li><Link to="/student/dashboard/my-results">My Results</Link></li>
      </ul>
    </div>
  );
};

export default StudentDashboard;
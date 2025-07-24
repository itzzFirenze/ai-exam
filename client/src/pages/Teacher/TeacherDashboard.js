import React from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';

const TeacherDashboard = () => {
  const userLogin = useSelector((state) => state.userLogin);
  const { userInfo } = userLogin;

  return (
    <div>
      <h1>Teacher Dashboard</h1>
      {userInfo && <p>Welcome, {userInfo.profile.firstName} {userInfo.profile.lastName}!</p>}
      <p>Manage your subjects, generate questions, and create exams here.</p>
      {/* Add teacher specific links */}
      <ul>
        <li><Link to="/teacher/question-generation">Generate Questions</Link></li>
        <li><Link to="/teacher/exam-creation">Create Exam</Link></li>
        <li><Link to="/teacher/my-exams">My Exams</Link></li>
        <li><Link to="/teacher/revaluation-requests">Revaluation Requests</Link></li>
        {/* ... other teacher links */}
      </ul>
    </div>
  );
};

export default TeacherDashboard;
import React from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';

const TeacherDashboard = () => {
  const userLogin = useSelector((state) => state.userLogin);
  const { userInfo } = userLogin;

  return (
    <div className="py-36">
      <h1>Teacher Dashboard</h1>
      {userInfo && <p>Welcome, {userInfo.profile.firstName} {userInfo.profile.lastName}!</p>}
      <p>Manage your subjects, generate questions, and create exams here.</p>
      <ul>
        <li><Link to="/teacher/dashboard/question-generation">Generate Questions</Link></li>
        <li><Link to="/teacher/dashboard/exam-creation">Create Exam</Link></li>
        <li><Link to="/teacher/dashboard/my-exams">My Exams</Link></li>
        <li><Link to="/teacher/dashboard/revaluation-requests">Revaluation Requests</Link></li>
      </ul>
    </div>
  );
};

export default TeacherDashboard;
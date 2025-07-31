import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import Message from '../../components/Message';
import Loader from '../../components/Loader';
import { listMyExamAttempts } from '../../redux/actions/examActions';

const StudentMyResults = () => {
   const dispatch = useDispatch();
   const navigate = useNavigate();

   const examAttemptListMy = useSelector((state) => state.examAttemptListMy);
   const { loading, error, attempts } = examAttemptListMy;

   const userLogin = useSelector((state) => state.userLogin);
   const { userInfo } = userLogin;

   useEffect(() => {
      if (!userInfo || userInfo.role !== 'student') {
         navigate('/login'); // Redirect if not logged in or not a student
      } else {
         dispatch(listMyExamAttempts());
      }
   }, [dispatch, navigate, userInfo]);

   return (
      <div className="container py-36">
         <div className="row">
            <div className="col-12">
               <div className="d-flex justify-content-between align-items-center mb-4">
                  <h1 className="h2 text-primary fw-bold">My Exam Results</h1>
                  <Link to="/student/dashboard" className="btn btn-outline-secondary">
                     <i className="fas fa-arrow-left me-2"></i>Back to Dashboard
                  </Link>
               </div>

               {loading ? (
                  <Loader />
               ) : error ? (
                  <Message variant='danger'>{error}</Message>
               ) : (
                  <>
                     {attempts && attempts.length === 0 ? (
                        <div className="text-center py-5">
                           <div className="mb-4">
                              <i className="fas fa-poll fa-4x text-muted"></i>
                           </div>
                           <Message variant='info'>
                              <h5>You haven't attempted any exams yet.</h5>
                              <p className="mb-0">Once you complete an exam, your results will appear here.</p>
                           </Message>
                        </div>
                     ) : (
                        <div className="card shadow-sm">
                           <div className="card-header bg-light">
                              <h5 className="mb-0">
                                 <i className="fas fa-list-alt me-2"></i>
                                 All Attempts ({attempts ? attempts.length : 0})
                              </h5>
                           </div>
                           <div className="card-body p-0">
                              <div className="table-responsive">
                                 <table className="table table-hover mb-0">
                                    <thead className="table-dark">
                                       <tr>
                                          <th scope="col" style={{ minWidth: '180px' }}>Exam Title</th>
                                          <th scope="col" style={{ minWidth: '120px' }}>Subject</th>
                                          <th scope="col" style={{ minWidth: '140px' }}>Teacher</th>
                                          <th scope="col" className="text-center" style={{ minWidth: '100px' }}>Score</th>
                                          <th scope="col" style={{ minWidth: '160px' }}>Date Attempted</th>
                                          <th scope="col" className="text-center" style={{ minWidth: '120px' }}>Duration</th>
                                          <th scope="col" className="text-center" style={{ minWidth: '120px' }}>Actions</th>
                                       </tr>
                                    </thead>
                                    <tbody>
                                       {attempts && attempts.map((attempt) => (
                                          <tr key={attempt._id}>
                                             <td className="fw-medium">{attempt.exam?.title || 'N/A'}</td>
                                             <td>{attempt.exam?.subject?.name || 'N/A'}</td>
                                             <td>{attempt.teacher?.firstName} {attempt.teacher?.lastName || 'N/A'}</td>
                                             <td className="text-center">
                                                <span className="fw-bold text-primary">{attempt.totalScore}</span>
                                                <span className="text-muted"> / {attempt.exam?.totalMarks || 'N/A'}</span>
                                             </td>
                                             <td>{new Date(attempt.endTime).toLocaleDateString()}</td>
                                             <td className="text-center">
                                                {attempt.startTime && attempt.endTime
                                                   ? `${Math.round((new Date(attempt.endTime) - new Date(attempt.startTime)) / (1000 * 60))} min`
                                                   : 'N/A'
                                                }
                                             </td>
                                             <td className="text-center">
                                                <Link to={`/student/dashboard/exam-results/${attempt._id}`} className="btn btn-sm btn-outline-primary">
                                                   <i className="fas fa-eye me-1"></i>View
                                                </Link>
                                             </td>
                                          </tr>
                                       ))}
                                    </tbody>
                                 </table>
                              </div>
                           </div>
                        </div>
                     )}
                  </>
               )}
            </div>
         </div>
      </div>
   );
};

export default StudentMyResults;
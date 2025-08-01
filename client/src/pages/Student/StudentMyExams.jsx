import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import Message from '../../components/Message';
import Loader from '../../components/Loader';
import { listAllocatedExams, listMyExamAttempts } from '../../redux/actions/examActions';

const StudentMyExams = () => {
   const dispatch = useDispatch();

   const allocatedExamsList = useSelector((state) => state.allocatedExamsList);
   const { loading, error, exams } = allocatedExamsList;

   const examAttemptListMy = useSelector((state) => state.examAttemptListMy);
   const { attempts } = examAttemptListMy;

   useEffect(() => {
      dispatch(listAllocatedExams());
      dispatch(listMyExamAttempts()); // Load attempts to check which exams have been attempted
   }, [dispatch]);

   // Helper function to find attempt for a specific exam
   const findAttemptForExam = (examId) => {
      return attempts?.find(attempt => attempt.exam?._id === examId);
   };

   return (
      <div className="container py-36">
         <div className="row">
            <div className="col-12">
               <div className="d-flex justify-content-between align-items-center mb-4">
                  <h1 className="h2 text-primary fw-bold">My Allocated Exams</h1>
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
                     {exams && exams.length === 0 ? (
                        <div className="text-center py-5">
                           <div className="mb-4">
                              <i className="fas fa-clipboard-list fa-4x text-muted"></i>
                           </div>
                           <Message variant='info'>
                              <h5>No exams currently allocated to you.</h5>
                              <p className="mb-0">Check back later or contact your instructor if you believe this is an error.</p>
                           </Message>
                        </div>
                     ) : (
                        <div className="card shadow-sm">
                           <div className="card-header bg-light">
                              <h5 className="mb-0">
                                 <i className="fas fa-list-alt me-2"></i>
                                 Your Exams ({exams ? exams.length : 0})
                              </h5>
                           </div>
                           <div className="card-body p-0">
                              <div className="table-responsive">
                                 <table className="table table-hover mb-0">
                                    <thead className="table-dark">
                                       <tr>
                                          <th scope="col" style={{minWidth: '200px'}}>Title</th>
                                          <th scope="col" style={{minWidth: '150px'}}>Subject</th>
                                          <th scope="col" className="text-center" style={{minWidth: '100px'}}>Questions</th>
                                          <th scope="col" className="text-center" style={{minWidth: '100px'}}>Duration</th>
                                          <th scope="col" style={{minWidth: '160px'}}>Scheduled Date</th>
                                          <th scope="col" className="text-center" style={{minWidth: '100px'}}>Status</th>
                                          <th scope="col" className="text-center" style={{minWidth: '180px'}}>Actions</th>
                                       </tr>
                                    </thead>
                                    <tbody>
                                       {exams && exams.map((exam) => {
                                          const isUpcoming = new Date(exam.scheduledDate) > new Date();
                                          const scheduledDate = new Date(exam.scheduledDate);
                                          const examAttempt = findAttemptForExam(exam._id);

                                          return (
                                             <tr key={exam._id}>
                                                <td className="fw-medium">{exam.title}</td>
                                                <td>
                                                   {exam.subject ? (
                                                      <div>
                                                         <div className="fw-medium">{exam.subject.name}</div>
                                                         <small className="text-muted">({exam.subject.code})</small>
                                                      </div>
                                                   ) : (
                                                      <span className="text-muted">N/A</span>
                                                   )}
                                                </td>
                                                <td className="text-center">
                                                   <span className="badge bg-light text-dark border">
                                                      {exam.questionSet ? exam.questionSet.totalQuestions : 'N/A'}
                                                   </span>
                                                </td>
                                                <td className="text-center">
                                                   <span className="fw-medium text-warning">
                                                      {exam.durationMinutes} min
                                                   </span>
                                                </td>
                                                <td>
                                                   <div>
                                                      <div className="fw-medium">{scheduledDate.toLocaleDateString()}</div>
                                                      <small className="text-muted">{scheduledDate.toLocaleTimeString()}</small>
                                                   </div>
                                                </td>
                                                <td className="text-center">
                                                   {examAttempt ? (
                                                      <span className="badge bg-success">
                                                         Completed
                                                      </span>
                                                   ) : isUpcoming ? (
                                                      <span className="badge bg-primary">
                                                         Upcoming
                                                      </span>
                                                   ) : (
                                                      <span className="badge bg-warning">
                                                         Available
                                                      </span>
                                                   )}
                                                </td>
                                                <td className="text-center">
                                                   <div className="d-flex gap-1 justify-content-center">
                                                      {!isUpcoming && !examAttempt && (
                                                         <Link
                                                            to={`/student/dashboard/take-exam/${exam._id}`}
                                                            className="btn btn-sm btn-primary"
                                                            title="Take Exam"
                                                         >
                                                            <i className="fas fa-play me-1"></i>Take Exam
                                                         </Link>
                                                      )}
                                                      {examAttempt && (
                                                         <Link
                                                            to={`/student/dashboard/exam-results/${examAttempt._id}`}
                                                            className="btn btn-sm btn-outline-secondary"
                                                            title="View Results"
                                                         >
                                                            <i className="fas fa-chart-bar me-1"></i>Results
                                                         </Link>
                                                      )}
                                                   </div>
                                                </td>
                                             </tr>
                                          );
                                       })}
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

export default StudentMyExams;
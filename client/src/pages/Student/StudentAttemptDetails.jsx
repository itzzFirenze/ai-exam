import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams, Link, useNavigate } from 'react-router-dom';
import Message from '../../components/Message';
import Loader from '../../components/Loader';
import { getMyExamAttemptDetails, applyForRevaluation } from '../../redux/actions/examActions';

const StudentAttemptDetails = () => {
   const dispatch = useDispatch();
   const navigate = useNavigate();
   const { attemptId } = useParams();

   const examAttemptDetails = useSelector((state) => state.examAttemptDetails);
   const { loading, error, attempt } = examAttemptDetails;

   const revaluationRequestCreate = useSelector((state) => state.revaluationRequestCreate);
   const { loading: revalLoading, error: revalError, success: revalSuccess } = revaluationRequestCreate;

   const userLogin = useSelector((state) => state.userLogin);
   const { userInfo } = userLogin;

   useEffect(() => {
      if (!userInfo || userInfo.role !== 'student') {
         navigate('/login');
      } else {
         dispatch(getMyExamAttemptDetails(attemptId));
      }
   }, [dispatch, navigate, userInfo, attemptId]);

   useEffect(() => {
      if (revalSuccess) {
         alert('Revaluation request submitted successfully!');
         // You might want to also dispatch a reset to clear the success flag
         // dispatch({ type: 'REVALUATION_REQUEST_CREATE_RESET' });
      }
   }, [revalSuccess]);

   const handleApplyRevaluation = (questionId) => {
      const description = window.prompt('Please describe why you want this question revalued:');
      if (description) {
         dispatch(applyForRevaluation(attemptId, { questionInAttemptId: questionId, requestDescription: description }));
      }
   };

   if (loading) {
      return <Loader />;
   }

   if (error) {
      return <Message variant='danger'>{error}</Message>;
   }

   if (!attempt || !attempt._id) {
      return <Message variant='info'>Attempt details not found or could not be loaded.</Message>;
   }

   return (
      <div className="container py-36">
         <div className="row">
            <div className="col-12">
               <div className="d-flex justify-content-between align-items-center mb-4">
                  <h1 className="h2 text-primary fw-bold">Exam Result: {attempt.exam?.title || 'N/A'}</h1>
                  <Link to="/student/dashboard/my-results" className="btn btn-outline-secondary">
                     <i className="fas fa-arrow-left me-2"></i>Back to My Results
                  </Link>
               </div>

               <div className="card shadow-sm mb-4">
                  <div className="card-header bg-light">
                     <h5 className="mb-0">Summary</h5>
                  </div>
                  <div className="card-body">
                     <p><strong>Subject:</strong> {attempt.exam?.subject?.name} ({attempt.exam?.subject?.code})</p>
                     <p><strong>Teacher:</strong> {attempt.teacher?.firstName} {attempt.teacher?.lastName}</p>
                     <p><strong>Date Attempted:</strong> {new Date(attempt.endTime).toLocaleDateString()}</p>
                     <p><strong>Duration Taken:</strong> {attempt.startTime && attempt.endTime
                        ? `${Math.round((new Date(attempt.endTime) - new Date(attempt.startTime)) / (1000 * 60))} min`
                        : 'N/A'
                     }</p>
                     <h4 className="mt-3">
                        Final Score: <span className="text-success">{attempt.totalScore}</span> / {attempt.exam?.totalMarks || 'N/A'}
                     </h4>
                     {attempt.isReevaluated && (
                        <span className="badge bg-warning text-dark">
                           <i className="fas fa-redo me-1"></i> Re-evaluated
                        </span>
                     )}
                  </div>
               </div>

               <div className="card shadow-sm">
                  <div className="card-header bg-light">
                     <h5 className="mb-0">Detailed Answers</h5>
                  </div>
                  <div className="card-body">
                     {attempt.answers && attempt.answers.length > 0 ? (
                        attempt.answers.map((ans, index) => (
                           <div key={ans.question._id} className={`mb-4 p-3 border rounded ${ans.isCorrect ? 'border-success' : 'border-danger'}`}>
                              <h6>Question {index + 1}: {ans.question?.text || 'N/A'}</h6>
                              <p className="mb-1">
                                 <strong>Your Answer:</strong>{' '}
                                 <span className={`${ans.isCorrect ? 'text-success' : 'text-danger fw-bold'}`}>
                                    {ans.studentSelectedOption || '[No Answer]'}
                                 </span>
                              </p>
                              <p className="mb-1">
                                 <strong>Correct Answer:</strong>{' '}
                                 <span className="text-primary fw-bold">{ans.question?.correctAnswer || 'N/A'}</span>
                              </p>
                              <p><strong>Status:</strong>{' '}
                                 {ans.isCorrect ? (
                                    <span className="badge bg-success">Correct</span>
                                 ) : (
                                    <span className="badge bg-danger">Incorrect</span>
                                 )}
                              </p>

                              {!ans.isCorrect && (
                                 <button
                                    className="btn btn-sm btn-warning"
                                    onClick={() => handleApplyRevaluation(ans.question._id)}
                                    disabled={revalLoading} // Disable while request is in progress
                                 >
                                    {revalLoading ? 'Submitting...' : 'Apply for Revaluation'}
                                 </button>
                              )}
                           </div>
                        ))
                     ) : (
                        <Message variant='info'>No detailed answers available for this attempt.</Message>
                     )}
                  </div>
               </div>
            </div>
         </div>
         {revalLoading && <Loader />}
         {revalError && <Message variant='danger' className="mt-3">{revalError}</Message>}
         {revalSuccess && <Message variant='success' className="mt-3">Revaluation request submitted successfully!</Message>}
      </div>
   );
};

export default StudentAttemptDetails;
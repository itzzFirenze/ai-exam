import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { listRevaluationRequests, reviewRevaluationRequest } from '../../redux/actions/revaluationActions';
import { REVALUATION_REVIEW_RESET } from '../../redux/constants/revaluationConstants';

const TeacherRevaluationRequests = () => {
   const [showReviewModal, setShowReviewModal] = useState(false);
   const [currentRevaluation, setCurrentRevaluation] = useState(null);
   const [newScore, setNewScore] = useState('');
   const [teacherComments, setTeacherComments] = useState('');
   const [reviewStatus, setReviewStatus] = useState('completed');
   const [message, setMessage] = useState(null);

   const dispatch = useDispatch();
   const navigate = useNavigate();

   const userLogin = useSelector((state) => state.userLogin);
   const { userInfo } = userLogin;

   const revaluationList = useSelector((state) => state.revaluationList);
   const { loading: loadingRequests, error: errorRequests, revaluations } = revaluationList;

   const revaluationReview = useSelector((state) => state.revaluationReview);
   const { loading: loadingReview, error: errorReview, success: successReview } = revaluationReview;

   // Add debug logging for revaluations data
   useEffect(() => {
      if (revaluations && revaluations.length > 0) {
         console.log('DEBUG: Revaluations data received:', revaluations);
         console.log('DEBUG: First revaluation item:', revaluations[0]);
         console.log('DEBUG: Question text for first item:', revaluations[0]?.questionText);
      }
   }, [revaluations]);

   // Fetch revaluation requests on load
   useEffect(() => {
      if (userInfo && userInfo.role === 'teacher' && userInfo.isVerified) {
         dispatch(listRevaluationRequests());
      } else {
         navigate('/login?message=pending_verification');
      }

      // Refetch requests after a successful review
      if (successReview) {
         setMessage('Revaluation reviewed successfully!');
         setShowReviewModal(false);
         setCurrentRevaluation(null);
         setNewScore('');
         setTeacherComments('');
         setReviewStatus('completed');
         dispatch(listRevaluationRequests());
         dispatch({ type: REVALUATION_REVIEW_RESET });
      }
      if (errorReview) {
         setMessage(`Error reviewing request: ${errorReview}`);
      }
   }, [dispatch, navigate, userInfo, successReview, errorReview]);

   const openReviewModal = (request) => {
      console.log('DEBUG: Opening review modal for request:', request);
      console.log('DEBUG: Question text from request:', request.questionText);

      setCurrentRevaluation(request);
      setNewScore(request.originalScoreForQuestion !== undefined ? request.originalScoreForQuestion : '');
      setTeacherComments(request.teacherComments || '');
      setReviewStatus(request.status === 'completed' || request.status === 'rejected' ? request.status : 'completed');
      setShowReviewModal(true);
      setMessage(null);
   };

   const submitReviewHandler = (e) => {
      e.preventDefault();
      if (!currentRevaluation) return;

      if (reviewStatus !== 'rejected' && (newScore === '' || isNaN(Number(newScore)))) {
         setMessage('New score is required and must be a number if not rejecting.');
         return;
      }
      if (!teacherComments.trim()) {
         setMessage('Comments are required for review.');
         return;
      }

      dispatch(reviewRevaluationRequest(
         currentRevaluation._id,
         Number(newScore),
         teacherComments,
         reviewStatus
      ));
   };

   return (
      <div>
         <h1>Revaluation Requests</h1>
         {message && <p style={{ color: message.includes('Error') ? 'red' : 'green' }}>{message}</p>}

         {loadingReview && <p>Processing review...</p>}
         {errorReview && <p style={{ color: 'red' }}>{errorReview}</p>}
         {errorRequests && <p style={{ color: 'red' }}>{errorRequests}</p>}

         {loadingRequests ? (
            <p>Loading revaluation requests...</p>
         ) : revaluations.length === 0 ? (
            <p style={{ marginTop: '20px' }}>No revaluation requests found.</p>
         ) : (
            <table border="1" style={{ width: '100%', borderCollapse: 'collapse', marginTop: '20px' }}>
               <thead>
                  <tr>
                     <th>Request ID</th>
                     <th>Exam Title</th>
                     <th>Student Name (Reg No.)</th>
                     <th>Question</th>
                     <th>Student Answer</th>
                     <th>Original Score</th>
                     <th>Request Date</th>
                     <th>Status</th>
                     <th>Actions</th>
                  </tr>
               </thead>
               <tbody>
                  {revaluations.map((request) => (
                     <tr key={request._id}>
                        <td>{request._id}</td>
                        <td>{request.examTitle}</td>
                        <td>{request.studentName} ({request.studentRegNo})</td>
                        <td>{request.questionText || 'Question text not available'}</td>
                        <td>{request.studentAnswerSelected}</td>
                        <td>{request.originalScoreForQuestion !== undefined ? request.originalScoreForQuestion : 'N/A'}</td>
                        <td>{new Date(request.requestDate).toLocaleDateString()}</td>
                        <td>{request.status}</td>
                        <td>
                           {(request.status === 'pending' || request.status === 'in_review') && (
                              <button onClick={() => openReviewModal(request)}>Review</button>
                           )}
                        </td>
                     </tr>
                  ))}
               </tbody>
            </table>
         )}

         {showReviewModal && currentRevaluation && (
            <div style={modalOverlayStyle}>
               <div style={modalContentStyle}>
                  <h2>Review Revaluation Request</h2>
                  {(loadingReview) && <p>Submitting review...</p>}
                  {(errorReview) && <p style={{ color: 'red' }}>{errorReview}</p>}
                  {message && <p style={{ color: message.includes('Error') ? 'red' : 'green' }}>{message}</p>}

                  <p><strong>Exam:</strong> {currentRevaluation.examTitle}</p>
                  <p><strong>Student:</strong> {currentRevaluation.studentName} ({currentRevaluation.studentRegNo})</p>
                  <p><strong>Question to Review:</strong> {currentRevaluation.questionText || 'Question text not available'}</p>
                  <p><strong>Student's Answer:</strong> {currentRevaluation.studentAnswerSelected}</p>
                  <p><strong>Original Score for Question:</strong> {currentRevaluation.originalScoreForQuestion}</p>
                  <p><strong>Request Description:</strong> {currentRevaluation.requestDescription}</p>
                  <p><strong>Current Status:</strong> {currentRevaluation.status}</p>

                  <form onSubmit={submitReviewHandler} style={{ marginTop: '20px' }}>
                     <div>
                        <label>New Score for Question (0 or 1):</label>
                        <input type="number" value={newScore} onChange={(e) => setNewScore(e.target.value)} min="0" max="1" />
                     </div>
                     <div>
                        <label>Teacher Comments:</label>
                        <textarea value={teacherComments} onChange={(e) => setTeacherComments(e.target.value)} rows="4" style={{ width: '100%' }} required></textarea>
                     </div>
                     <div>
                        <label>Set Status:</label>
                        <select value={reviewStatus} onChange={(e) => setReviewStatus(e.target.value)}>
                           <option value="completed">Completed</option>
                           <option value="rejected">Rejected</option>
                           <option value="in_review">In Review</option>
                        </select>
                     </div>
                     <button type="submit" disabled={loadingReview} style={{ marginTop: '15px' }}>Submit Review</button>
                     <button type="button" onClick={() => setShowReviewModal(false)} style={{ marginLeft: '10px' }}>Cancel</button>
                  </form>
               </div>
            </div>
         )}
      </div>
   );
};

const modalOverlayStyle = {
   position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
   background: 'rgba(0,0,0,0.7)', display: 'flex',
   justifyContent: 'center', alignItems: 'center', zIndex: 1000,
};

const modalContentStyle = {
   background: '#fff', padding: '30px', borderRadius: '8px',
   maxWidth: '600px', width: '90%', maxHeight: '90vh', overflowY: 'auto',
   boxShadow: '0 4px 8px rgba(0,0,0,0.1)', zIndex: 1001,
};

export default TeacherRevaluationRequests;
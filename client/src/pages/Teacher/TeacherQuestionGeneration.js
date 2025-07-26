import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { generateQuestions, listQuestionSets, getQuestionSetDetails, updateQuestion, deleteQuestion } from '../../redux/actions/questionActions';
import { listSubjects } from '../../redux/actions/subjectActions';
import {
   QUESTION_GENERATE_RESET,
   QUESTION_UPDATE_RESET,
   QUESTION_DELETE_RESET,
   QUESTION_SET_DETAILS_RESET,
} from '../../redux/constants/questionConstants';

const TeacherQuestionGeneration = () => {
   const [moduleName, setModuleName] = useState('');
   const [numberOfQuestions, setNumberOfQuestions] = useState(3);
   const [pdfFile, setPdfFile] = useState(null);
   const [selectedSubjectId, setSelectedSubjectId] = useState('');
   const [message, setMessage] = useState(null);

   const [showQuestionSetModal, setShowQuestionSetModal] = useState(false);
   const [selectedQuestionSetId, setSelectedQuestionSetId] = useState(null); // Store ID instead of object
   const [currentQuestionBeingEdited, setCurrentQuestionBeingEdited] = useState(null);
   const [editQuestionData, setEditQuestionData] = useState({
      text: '', options: [], correctAnswer: '', difficulty: ''
   });

   const dispatch = useDispatch();
   const navigate = useNavigate();

   const userLogin = useSelector((state) => state.userLogin);
   const { userInfo } = userLogin;

   const subjectList = useSelector((state) => state.subjectList);
   const { loading: loadingSubjects, error: errorSubjects, subjects } = subjectList;

   const questionGenerate = useSelector((state) => state.questionGenerate);
   const { loading: loadingGenerate, error: errorGenerate, success: successGenerate, questionSet: generatedQuestionSet } = questionGenerate;

   const questionSetList = useSelector((state) => state.questionSetList);
   const { loading: loadingQuestionSets, error: errorQuestionSets, questionSets } = questionSetList;

   const questionSetDetails = useSelector((state) => state.questionSetDetails);
   const { loading: loadingSetDetails, error: errorSetDetails, questionSet: detailedQuestionSet } = questionSetDetails;

   const questionUpdate = useSelector((state) => state.questionUpdate);
   const { loading: loadingUpdate, error: errorUpdate, success: successUpdate } = questionUpdate;

   const questionDelete = useSelector((state) => state.questionDelete);
   const { loading: loadingDelete, error: errorDelete, success: successDelete } = questionDelete;

   // Fetch teacher's subjects
   useEffect(() => {
      if (userInfo && userInfo.role === 'teacher' && userInfo.isVerified) {
         dispatch(listSubjects());
         dispatch(listQuestionSets());
      } else {
         navigate('/login?message=pending_verification');
      }
   }, [dispatch, navigate, userInfo]);

   // Filter subjects
   const teacherAssignedSubjects = subjects.filter(subject =>
      subject.assignedTeachers.some(teacher => teacher._id === userInfo.profile._id)
   );
   
   useEffect(() => {
      if (teacherAssignedSubjects.length > 0 && !selectedSubjectId) {
         setSelectedSubjectId(teacherAssignedSubjects[0]._id);
      }
   }, [teacherAssignedSubjects, selectedSubjectId]);

   useEffect(() => {
      if (successGenerate) {
         setMessage(`Successfully generated ${generatedQuestionSet.totalQuestions} questions!`);
         setModuleName('');
         setNumberOfQuestions(3);
         setPdfFile(null);
         dispatch(listQuestionSets());
         dispatch({ type: QUESTION_GENERATE_RESET });
      }
      if (errorGenerate) {
         setMessage(`Error generating questions: ${errorGenerate}`);
      }
   }, [dispatch, successGenerate, errorGenerate, generatedQuestionSet]);

   useEffect(() => {
      if (successUpdate || successDelete) {
         setMessage('Operation successful!');
         dispatch(listQuestionSets());
         if (selectedQuestionSetId) {
            // Refresh the detailed question set after update/delete
            dispatch(getQuestionSetDetails(selectedQuestionSetId));
         }
         setCurrentQuestionBeingEdited(null);
         dispatch({ type: QUESTION_UPDATE_RESET });
         dispatch({ type: QUESTION_DELETE_RESET });
      }
      if (errorUpdate || errorDelete) {
         setMessage(`Error: ${errorUpdate || errorDelete}`);
      }
   }, [dispatch, successUpdate, successDelete, errorUpdate, errorDelete, selectedQuestionSetId]);

   const submitGenerateHandler = async (e) => {
      e.preventDefault();
      if (!selectedSubjectId || !moduleName || !numberOfQuestions || !pdfFile) {
         setMessage('Please fill all fields and select a PDF file.');
         return;
      }
      setMessage(null);
      dispatch(generateQuestions(selectedSubjectId, moduleName, numberOfQuestions, pdfFile));
   };

   const openQuestionSetDetails = (setId) => {
      console.log('Opening question set details for ID:', setId); // Debug log
      setSelectedQuestionSetId(setId);
      setShowQuestionSetModal(true);
      dispatch(getQuestionSetDetails(setId));
   };

   const closeQuestionSetDetails = () => {
      setShowQuestionSetModal(false);
      setSelectedQuestionSetId(null);
      setCurrentQuestionBeingEdited(null);
      dispatch({ type: QUESTION_SET_DETAILS_RESET });
   };

   const openEditQuestionForm = (question) => {
      setCurrentQuestionBeingEdited(question);
      setEditQuestionData({
         text: question.text,
         options: [...question.options],
         correctAnswer: question.correctAnswer,
         difficulty: question.difficulty,
      });
   };

   const submitQuestionUpdateHandler = (e) => {
      e.preventDefault();
      if (!selectedQuestionSetId || !currentQuestionBeingEdited) {
         console.error('Missing selectedQuestionSetId or currentQuestionBeingEdited');
         return;
      }
      dispatch(updateQuestion(
         selectedQuestionSetId,
         currentQuestionBeingEdited._id,
         editQuestionData
      ));
   };

   const deleteQuestionHandler = (questionId) => {
      if (window.confirm('Are you sure you want to delete this question?')) {
         if (!selectedQuestionSetId) {
            console.error('Missing selectedQuestionSetId');
            return;
         }
         dispatch(deleteQuestion(selectedQuestionSetId, questionId));
      }
   };

   // Clear message after 5 seconds
   useEffect(() => {
      if (message) {
         const timer = setTimeout(() => setMessage(null), 5000);
         return () => clearTimeout(timer);
      }
   }, [message]);

   return (
      <div>
         <h1>Generate & Manage Questions</h1>
         {message && <p style={{ color: message.includes('Error') ? 'red' : 'green' }}>{message}</p>}

         <h2>Generate New Questions from Notes</h2>
         {errorGenerate && <p style={{ color: 'red' }}>{errorGenerate}</p>}
         {loadingGenerate && <p>Generating questions from PDF (this may take a minute)...</p>}
         <form onSubmit={submitGenerateHandler}>
            <div>
               <label>Subject:</label>
               {loadingSubjects ? (
                  <p>Loading subjects...</p>
               ) : errorSubjects ? (
                  <p style={{ color: 'red' }}>{errorSubjects}</p>
               ) : teacherAssignedSubjects.length === 0 ? (
                  <p>No subjects assigned to you. Please ask Admin to assign subjects.</p>
               ) : (
                  <select value={selectedSubjectId} onChange={(e) => setSelectedSubjectId(e.target.value)} required>
                     {teacherAssignedSubjects.map(subject => (
                        <option key={subject._id} value={subject._id}>
                           {subject.name} ({subject.code})
                        </option>
                     ))}
                  </select>
               )}
            </div>
            <div>
               <label>Module Name:</label>
               <input type="text" value={moduleName} onChange={(e) => setModuleName(e.target.value)} required />
            </div>
            <div>
               <label>Number of Questions (MCQ):</label>
               <input type="number" value={numberOfQuestions} onChange={(e) => setNumberOfQuestions(Number(e.target.value))} required min="1" max="10" />
            </div>
            <div>
               <label>Upload PDF Notes:</label>
               <input type="file" accept="application/pdf" onChange={(e) => setPdfFile(e.target.files[0])} required />
            </div>
            <button type="submit" disabled={loadingGenerate || teacherAssignedSubjects.length === 0}>
               Generate Questions
            </button>
         </form>

         <h2 style={{ marginTop: '30px' }}>Your Question Sets</h2>
         {loadingQuestionSets ? (
            <p>Loading question sets...</p>
         ) : errorQuestionSets ? (
            <p style={{ color: 'red' }}>{errorQuestionSets}</p>
         ) : questionSets.length === 0 ? (
            <p>You haven't generated any question sets yet.</p>
         ) : (
            <table border="1" style={{ width: '100%', borderCollapse: 'collapse', marginTop: '10px' }}>
               <thead>
                  <tr>
                     <th>Set Name</th>
                     <th>Subject</th>
                     <th>Questions</th>
                     <th>Source File</th>
                     <th>Modified</th>
                     <th>Actions</th>
                  </tr>
               </thead>
               <tbody>
                  {questionSets.map((set) => (
                     <tr key={set._id}>
                        <td>{set.name}</td>
                        <td>{set.subject ? `${set.subject.name} (${set.subject.code})` : 'N/A'}</td>
                        <td>{set.totalQuestions}</td>
                        <td>{set.sourceDocumentName}</td>
                        <td>{set.isModifiedByTeacher ? 'Yes' : 'No'}</td>
                        <td>
                           <button onClick={() => openQuestionSetDetails(set._id)}>View/Edit</button>
                        </td>
                     </tr>
                  ))}
               </tbody>
            </table>
         )}

         {showQuestionSetModal && (
            <div style={modalOverlayStyle}>
               <div style={modalContentStyle}>
                  {loadingSetDetails ? (
                     <p>Loading set details...</p>
                  ) : errorSetDetails ? (
                     <p style={{ color: 'red' }}>{errorSetDetails}</p>
                  ) : detailedQuestionSet ? (
                     <>
                        <h2>{detailedQuestionSet.name}</h2>
                        <p>Subject: {detailedQuestionSet.subject ? `${detailedQuestionSet.subject.name} (${detailedQuestionSet.subject.code})` : 'N/A'}</p>
                        <p>Total Questions: {detailedQuestionSet.totalQuestions}</p>
                        <p>Source: {detailedQuestionSet.sourceDocumentName}</p>
                        <p>Last Modified: {new Date(detailedQuestionSet.modifiedAt || detailedQuestionSet.generatedAt).toLocaleDateString()}</p>

                        <h3 style={{ marginTop: '20px' }}>Questions:</h3>
                        {(loadingUpdate || loadingDelete) && <p>Processing question action...</p>}
                        {(errorUpdate || errorDelete) && <p style={{ color: 'red' }}>{errorUpdate || errorDelete}</p>}
                        
                        {detailedQuestionSet.questions && detailedQuestionSet.questions.length > 0 ? (
                           detailedQuestionSet.questions.map((q, index) => (
                              <div key={q._id} style={{ border: '1px solid #ccc', padding: '10px', marginBottom: '10px', borderRadius: '5px' }}>
                                 <p><strong>{index + 1}. {q.text}</strong></p>
                                 <ul style={{ listStyleType: 'none', padding: 0 }}>
                                    {q.options.map((option, idx) => (
                                       <li key={idx} style={{ color: option === q.correctAnswer ? 'green' : 'inherit', fontWeight: option === q.correctAnswer ? 'bold' : 'normal' }}>
                                          {String.fromCharCode(65 + idx)}. {option}
                                       </li>
                                    ))}
                                 </ul>
                                 <p><strong>Correct Answer:</strong> {q.correctAnswer}</p>
                                 <p><strong>Difficulty:</strong> {q.difficulty}</p>
                                 <div style={{ marginTop: '10px' }}>
                                    <button onClick={() => openEditQuestionForm(q)} disabled={loadingUpdate || loadingDelete}>
                                       Edit Question
                                    </button>
                                    <button 
                                       onClick={() => deleteQuestionHandler(q._id)} 
                                       style={{ marginLeft: '10px', backgroundColor: '#ff4444', color: 'white' }}
                                       disabled={loadingUpdate || loadingDelete}
                                    >
                                       Delete Question
                                    </button>
                                 </div>
                              </div>
                           ))
                        ) : (
                           <p>No questions in this set.</p>
                        )}
                     </>
                  ) : (
                     <p>No question set data available.</p>
                  )}
                  <button onClick={closeQuestionSetDetails} style={{ marginTop: '20px' }}>Close</button>
               </div>
            </div>
         )}

         {currentQuestionBeingEdited && (
            <div style={modalOverlayStyle}>
               <div style={modalContentStyle}>
                  <h3>Edit Question</h3>
                  {loadingUpdate && <p>Updating question...</p>}
                  {errorUpdate && <p style={{ color: 'red' }}>{errorUpdate}</p>}
                  <form onSubmit={submitQuestionUpdateHandler}>
                     <div style={{ marginBottom: '15px' }}>
                        <label><strong>Question Text:</strong></label>
                        <textarea 
                           value={editQuestionData.text} 
                           onChange={(e) => setEditQuestionData({ ...editQuestionData, text: e.target.value })} 
                           rows="4" 
                           style={{ width: '100%', marginTop: '5px' }} 
                           required
                        />
                     </div>
                     {editQuestionData.options.map((option, index) => (
                        <div key={index} style={{ marginBottom: '10px' }}>
                           <label><strong>Option {String.fromCharCode(65 + index)}:</strong></label>
                           <input 
                              type="text" 
                              value={option} 
                              onChange={(e) => {
                                 const newOptions = [...editQuestionData.options];
                                 newOptions[index] = e.target.value;
                                 setEditQuestionData({ ...editQuestionData, options: newOptions });
                              }} 
                              style={{ width: '100%', marginTop: '5px' }}
                              required 
                           />
                        </div>
                     ))}
                     <div style={{ marginBottom: '15px' }}>
                        <label><strong>Correct Answer:</strong></label>
                        <input 
                           type="text" 
                           value={editQuestionData.correctAnswer} 
                           onChange={(e) => setEditQuestionData({ ...editQuestionData, correctAnswer: e.target.value })} 
                           style={{ width: '100%', marginTop: '5px' }}
                           required 
                        />
                     </div>
                     <div style={{ marginBottom: '15px' }}>
                        <label><strong>Difficulty:</strong></label>
                        <select 
                           value={editQuestionData.difficulty} 
                           onChange={(e) => setEditQuestionData({ ...editQuestionData, difficulty: e.target.value })} 
                           style={{ width: '100%', marginTop: '5px' }}
                           required
                        >
                           <option value="easy">Easy</option>
                           <option value="medium">Medium</option>
                           <option value="hard">Hard</option>
                        </select>
                     </div>
                     <div>
                        <button type="submit" disabled={loadingUpdate}>
                           {loadingUpdate ? 'Updating...' : 'Update Question'}
                        </button>
                        <button 
                           type="button" 
                           onClick={() => setCurrentQuestionBeingEdited(null)} 
                           style={{ marginLeft: '10px' }}
                           disabled={loadingUpdate}
                        >
                           Cancel
                        </button>
                     </div>
                  </form>
               </div>
            </div>
         )}
      </div>
   );
};

const modalOverlayStyle = {
   position: 'fixed',
   top: 0, left: 0, right: 0, bottom: 0,
   background: 'rgba(0,0,0,0.7)',
   display: 'flex',
   justifyContent: 'center',
   alignItems: 'center',
   zIndex: 1000,
};

const modalContentStyle = {
   background: '#fff',
   padding: '30px',
   borderRadius: '8px',
   maxWidth: '700px',
   width: '90%',
   maxHeight: '90vh',
   overflowY: 'auto',
   boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
   zIndex: 1001,
};

export default TeacherQuestionGeneration;
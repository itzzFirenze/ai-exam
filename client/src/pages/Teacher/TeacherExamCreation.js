import React, { useEffect, useState, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { createExam, listMyExams, deleteExam } from '../../redux/actions/examActions';
import { listSubjects } from '../../redux/actions/subjectActions';
import { listQuestionSets } from '../../redux/actions/questionActions';
import { listStudentProfiles } from '../../redux/actions/userActions';

import { EXAM_CREATE_RESET } from '../../redux/constants/examConstants';

const TeacherExamCreation = () => {
   const [showModal, setShowModal] = useState(false);
   const [editMode, setEditMode] = useState(false);
   const [examId, setExamId] = useState(null);

   const [title, setTitle] = useState('');
   const [description, setDescription] = useState('');
   const [selectedSubjectId, setSelectedSubjectId] = useState('');
   const [selectedQuestionSetId, setSelectedQuestionSetId] = useState('');
   const [durationMinutes, setDurationMinutes] = useState('');
   const [scheduledDate, setScheduledDate] = useState('');
   const [assignedStudentIds, setAssignedStudentIds] = useState([]);
   const [message, setMessage] = useState(null);

   const dispatch = useDispatch();
   const navigate = useNavigate();

   const userLogin = useSelector((state) => state.userLogin);
   const { userInfo, loading: userLoading } = userLogin;

   const subjectList = useSelector((state) => state.subjectList);
   const { loading: loadingSubjects, error: errorSubjects, subjects = [] } = subjectList;

   const questionSetList = useSelector((state) => state.questionSetList);
   const { loading: loadingQuestionSets, error: errorQuestionSets, questionSets = [] } = questionSetList;

   const studentProfileList = useSelector((state) => state.studentProfileList);
   const { loading: loadingStudents, error: errorStudents, students: allStudents = [] } = studentProfileList;

   const examCreate = useSelector((state) => state.examCreate);
   const { loading: loadingCreate, error: errorCreate, success: successCreate, exam: createdExam } = examCreate;

   const examListMy = useSelector((state) => state.examListMy);
   const { loading: loadingExams, error: errorExams, exams = [] } = examListMy;

   const examDelete = useSelector((state) => state.examDelete);
   const { loading: loadingDelete, error: errorDelete, success: successDelete } = examDelete;

   // Debug: Add console logs to understand the userInfo state
   useEffect(() => {
      console.log('UserLogin state:', userLogin);
      console.log('UserInfo:', userInfo);
      console.log('User loading:', userLoading);
      if (userInfo) {
         console.log('User role:', userInfo.role);
         console.log('User verified:', userInfo.isVerified);
         console.log('User profile:', userInfo.profile);
      }
   }, [userLogin, userInfo, userLoading]);

   // Modified authentication check with better error handling
   useEffect(() => {
      // Wait for user loading to complete
      if (userLoading) {
         console.log('User is still loading...');
         return;
      }

      // Check if user is logged in
      if (!userInfo) {
         console.log('No userInfo found, redirecting to login');
         navigate('/login?message=please_login');
         return;
      }

      // Check if user has the right role
      if (userInfo.role !== 'teacher') {
         console.log('User is not a teacher, role:', userInfo.role);
         navigate('/login?message=unauthorized_role');
         return;
      }

      // Check if user is verified (make this optional if causing issues)
      if (userInfo.isVerified === false) {
         console.log('User is not verified');
         navigate('/login?message=pending_verification');
         return;
      }

      // If all checks pass, load the data
      console.log('All checks passed, loading data...');
      dispatch(listSubjects());
      dispatch(listQuestionSets());
      dispatch(listStudentProfiles());
      dispatch(listMyExams());

   }, [dispatch, navigate, userLoading, userInfo]);

   // Use useMemo for filtered arrays
   const teacherAssignedSubjects = useMemo(() => {
      if (!userInfo?.profile?._id) return [];
      return subjects.filter(subject =>
         subject.assignedTeachers && subject.assignedTeachers.some(teacher =>
            teacher._id === userInfo.profile._id
         )
      );
   }, [subjects, userInfo]);

   const teacherOwnedQuestionSets = useMemo(() => {
      if (!userInfo?.profile?._id) return [];
      return questionSets.filter(qSet =>
         qSet.teacher === userInfo.profile._id
      );
   }, [questionSets, userInfo]);

   // Set default selected subject/question set if available
   useEffect(() => {
      if (teacherAssignedSubjects.length > 0 && !selectedSubjectId) {
         setSelectedSubjectId(teacherAssignedSubjects[0]._id);
      }
      if (teacherOwnedQuestionSets.length > 0 && !selectedQuestionSetId) {
         setSelectedQuestionSetId(teacherOwnedQuestionSets[0]._id);
      }
   }, [teacherAssignedSubjects, teacherOwnedQuestionSets, selectedSubjectId, selectedQuestionSetId]);

   // Handle exam creation/deletion success
   useEffect(() => {
      if (successCreate || successDelete) {
         setMessage(successCreate ? 'Exam created successfully!' : 'Exam deleted successfully!');
         setShowModal(false);
         setTitle('');
         setDescription('');
         setDurationMinutes('');
         setScheduledDate('');
         setAssignedStudentIds([]);
         setSelectedSubjectId(teacherAssignedSubjects.length > 0 ? teacherAssignedSubjects[0]._id : '');
         setSelectedQuestionSetId(teacherOwnedQuestionSets.length > 0 ? teacherOwnedQuestionSets[0]._id : '');

         dispatch(listMyExams());
         dispatch({ type: EXAM_CREATE_RESET });
      }
      if (errorCreate || errorDelete) {
         setMessage(`Error: ${errorCreate || errorDelete}`);
      }
   }, [dispatch, successCreate, errorCreate, successDelete, errorDelete, teacherAssignedSubjects, teacherOwnedQuestionSets]);

   const openCreateModal = () => {
      setEditMode(false);
      setExamId(null);
      setTitle('');
      setDescription('');
      setDurationMinutes('');
      setScheduledDate('');
      setAssignedStudentIds([]);
      setMessage(null);
      setSelectedSubjectId(teacherAssignedSubjects.length > 0 ? teacherAssignedSubjects[0]._id : '');
      setSelectedQuestionSetId(teacherOwnedQuestionSets.length > 0 ? teacherOwnedQuestionSets[0]._id : '');
      setShowModal(true);
   };

   const submitHandler = (e) => {
      e.preventDefault();
      if (!selectedSubjectId || !selectedQuestionSetId || !title || !durationMinutes || !scheduledDate) {
         setMessage('Please fill all required fields.');
         return;
      }

      const examData = {
         title,
         description,
         subjectId: selectedSubjectId,
         questionSetId: selectedQuestionSetId,
         durationMinutes: Number(durationMinutes),
         scheduledDate,
         assignedStudentIds: assignedStudentIds.filter(Boolean),
      };

      if (editMode) {
         setMessage('Update functionality not yet implemented.');
      } else {
         dispatch(createExam(examData));
      }
   };

   const deleteHandler = (id) => {
      if (window.confirm('Are you sure you want to delete this exam?')) {
         dispatch(deleteExam(id));
      }
   };

   const handleStudentSelectChange = (e) => {
      const options = Array.from(e.target.selectedOptions);
      const values = options.map(option => option.value);
      setAssignedStudentIds(values);
   };

   useEffect(() => {
      if (message) {
         const timer = setTimeout(() => setMessage(null), 5000);
         return () => clearTimeout(timer);
      }
   }, [message]);

   // Show loading while user authentication is being checked
   if (userLoading) {
      return <div>Loading...</div>;
   }

   return (
      <div>
         <h1>Exam Management</h1>
         {message && <p style={{ color: message.includes('Error') ? 'red' : 'green' }}>{message}</p>}

         <button onClick={openCreateModal} style={{
            backgroundColor: '#28a745', color: 'white', border: 'none',
            padding: '10px 20px', borderRadius: '5px', cursor: 'pointer', marginBottom: '20px'
         }}>
            Create New Exam
         </button>

         {loadingDelete && <p>Processing delete request...</p>}
         {errorDelete && <p style={{ color: 'red' }}>{errorDelete}</p>}
         {errorExams && <p style={{ color: 'red' }}>{errorExams}</p>}

         {loadingExams ? (
            <p>Loading exams...</p>
         ) : exams.length === 0 ? (
            <p style={{ marginTop: '20px' }}>No exams created yet.</p>
         ) : (
            <table border="1" style={{ width: '100%', borderCollapse: 'collapse', marginTop: '20px' }}>
               <thead>
                  <tr>
                     <th>Title</th>
                     <th>Subject</th>
                     <th>Questions</th>
                     <th>Duration</th>
                     <th>Scheduled Date</th>
                     <th>Assigned Students</th>
                     <th>Status</th>
                     <th>Actions</th>
                  </tr>
               </thead>
               <tbody>
                  {exams.map((exam) => (
                     <tr key={exam._id}>
                        <td>{exam.title}</td>
                        <td>
                           {exam.subject // Check if subject is populated
                              ? `${exam.subject.name} (${exam.subject.code})`
                              : 'N/A'}
                        </td>
                        <td>
                           {exam.questionSet // Check if questionSet is populated
                              ? exam.questionSet.totalQuestions
                              : 'N/A'}
                        </td>
                        <td>{exam.durationMinutes} min</td>
                        <td>{new Date(exam.scheduledDate).toLocaleDateString()}</td>
                        <td>
                           {exam.assignedStudents && exam.assignedStudents.length > 0
                              ? exam.assignedStudents.map(s =>
                                 // 's' here is already a Student Profile object (due to backend populate)
                                 s.firstName // Check for firstName (if profile populated)
                                    ? `${s.firstName} ${s.lastName} (${s.registrationNo || ''})` // Display name and regNo
                                    : (s.user?.email || 'N/A') // Fallback to user email if profile name isn't there
                              ).join(', ')
                              : 'None'}
                        </td>
                        <td>{exam.status}</td>
                        <td>
                           <button
                              onClick={() => deleteHandler(exam._id)}
                              style={{
                                 marginLeft: '10px',
                                 backgroundColor: '#ff4444',
                                 color: 'white',
                                 border: 'none',
                                 padding: '5px 10px',
                                 borderRadius: '3px',
                                 cursor: 'pointer'
                              }}
                              disabled={loadingDelete}
                           >
                              Delete
                           </button>
                        </td>
                     </tr>
                  ))}
               </tbody>
            </table>
         )}

         {showModal && (
            <div style={modalOverlayStyle}>
               <div style={modalContentStyle}>
                  <h2>{editMode ? 'Edit Exam' : 'Create New Exam'}</h2>
                  {loadingCreate && <p>Creating exam...</p>}
                  {errorCreate && <p style={{ color: 'red' }}>{errorCreate}</p>}

                  <form onSubmit={submitHandler}>
                     <div style={{ marginBottom: '15px' }}>
                        <label><strong>Title:</strong></label>
                        <input
                           type="text"
                           value={title}
                           onChange={(e) => setTitle(e.target.value)}
                           required
                           style={{ width: '100%', marginTop: '5px', padding: '5px' }}
                        />
                     </div>

                     <div style={{ marginBottom: '15px' }}>
                        <label><strong>Description:</strong></label>
                        <textarea
                           value={description}
                           onChange={(e) => setDescription(e.target.value)}
                           rows="3"
                           style={{ width: '100%', marginTop: '5px', padding: '5px' }}
                        />
                     </div>

                     <div style={{ marginBottom: '15px' }}>
                        <label><strong>Subject:</strong></label>
                        {loadingSubjects ? (
                           <p>Loading subjects...</p>
                        ) : errorSubjects ? (
                           <p style={{ color: 'red' }}>{errorSubjects}</p>
                        ) : teacherAssignedSubjects.length === 0 ? (
                           <p>No subjects assigned to you.</p>
                        ) : (
                           <select
                              value={selectedSubjectId}
                              onChange={(e) => setSelectedSubjectId(e.target.value)}
                              required
                              style={{ width: '100%', marginTop: '5px', padding: '5px' }}
                           >
                              {teacherAssignedSubjects.map(subject => (
                                 <option key={subject._id} value={subject._id}>
                                    {subject.name} ({subject.code})
                                 </option>
                              ))}
                           </select>
                        )}
                     </div>

                     <div style={{ marginBottom: '15px' }}>
                        <label><strong>Question Set:</strong></label>
                        {loadingQuestionSets ? (
                           <p>Loading question sets...</p>
                        ) : errorQuestionSets ? (
                           <p style={{ color: 'red' }}>{errorQuestionSets}</p>
                        ) : teacherOwnedQuestionSets.length === 0 ? (
                           <p>No question sets created by you. <a href="/teacher/questions">Create one first</a>.</p>
                        ) : (
                           <select
                              value={selectedQuestionSetId}
                              onChange={(e) => setSelectedQuestionSetId(e.target.value)}
                              required
                              style={{ width: '100%', marginTop: '5px', padding: '5px' }}
                           >
                              {teacherOwnedQuestionSets.map(qSet => (
                                 <option key={qSet._id} value={qSet._id}>
                                    {qSet.name} ({qSet.totalQuestions} Questions)
                                 </option>
                              ))}
                           </select>
                        )}
                     </div>

                     <div style={{ marginBottom: '15px' }}>
                        <label><strong>Duration (Minutes):</strong></label>
                        <input
                           type="number"
                           value={durationMinutes}
                           onChange={(e) => setDurationMinutes(e.target.value)}
                           required
                           min="1"
                           style={{ width: '100%', marginTop: '5px', padding: '5px' }}
                        />
                     </div>

                     <div style={{ marginBottom: '15px' }}>
                        <label><strong>Scheduled Date/Time:</strong></label>
                        <input
                           type="datetime-local"
                           value={scheduledDate}
                           onChange={(e) => setScheduledDate(e.target.value)}
                           required
                           style={{ width: '100%', marginTop: '5px', padding: '5px' }}
                        />
                     </div>

                     <div style={{ marginBottom: '15px' }}>
                        <label><strong>Assign Students (Optional):</strong></label>
                        <p style={{ fontSize: '12px', color: '#666', marginTop: '5px' }}>
                           Hold Ctrl (Cmd on Mac) to select multiple students
                        </p>
                        {loadingStudents ? (
                           <p>Loading students...</p>
                        ) : errorStudents ? (
                           <p style={{ color: 'red' }}>{errorStudents}</p>
                        ) : allStudents.length === 0 ? (
                           <p>No students available to assign.</p>
                        ) : (
                           <select
                              multiple={true}
                              value={assignedStudentIds}
                              onChange={handleStudentSelectChange}
                              style={{
                                 minHeight: '100px',
                                 width: '100%',
                                 marginTop: '5px',
                                 padding: '5px'
                              }}
                           >
                              {allStudents.map(studentProfile => (
                                 <option key={studentProfile._id} value={studentProfile._id}>
                                    {`${studentProfile.firstName} ${studentProfile.lastName} (${studentProfile.registrationNo || studentProfile.user?.email})`}
                                 </option>
                              ))}
                           </select>
                        )}
                     </div>

                     <div>
                        <button
                           type="submit"
                           disabled={loadingCreate}
                           style={{
                              backgroundColor: '#007bff',
                              color: 'white',
                              border: 'none',
                              padding: '10px 20px',
                              borderRadius: '5px',
                              cursor: loadingCreate ? 'not-allowed' : 'pointer',
                              opacity: loadingCreate ? 0.6 : 1
                           }}
                        >
                           {loadingCreate
                              ? 'Creating...'
                              : editMode
                                 ? 'Update Exam'
                                 : 'Create Exam'}
                        </button>
                        <button
                           type="button"
                           onClick={() => setShowModal(false)}
                           style={{
                              marginLeft: '10px',
                              backgroundColor: '#6c757d',
                              color: 'white',
                              border: 'none',
                              padding: '10px 20px',
                              borderRadius: '5px',
                              cursor: 'pointer'
                           }}
                           disabled={loadingCreate}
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
   maxWidth: '600px',
   width: '90%',
   maxHeight: '90vh',
   overflowY: 'auto',
   boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
   zIndex: 1001,
};

export default TeacherExamCreation;
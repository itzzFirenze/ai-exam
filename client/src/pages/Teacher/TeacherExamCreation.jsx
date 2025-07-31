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


   useEffect(() => {
      if (userLoading) {
         return;
      }

      if (!userInfo) {
         navigate('/login?message=please_login');
         return;
      }

      if (userInfo.role !== 'teacher') {
         navigate('/login?message=unauthorized_role');
         return;
      }

      if (userInfo.isVerified === false) {
         navigate('/login?message=pending_verification');
         return;
      }

      dispatch(listSubjects());
      dispatch(listQuestionSets());
      dispatch(listStudentProfiles());
      dispatch(listMyExams());

   }, [dispatch, navigate, userLoading, userInfo]);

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

   // Filter students based on selected subject
   const eligibleStudents = useMemo(() => {
      if (!selectedSubjectId || !allStudents.length) return [];
      
      return allStudents.filter(student => {
         // Check if the student has enrolled in the selected subject
         return student.enrolledSubjects && 
                student.enrolledSubjects.some(subject => {
                   // Handle both populated objects and direct ObjectId strings
                   if (typeof subject === 'object' && subject._id) {
                      return subject._id === selectedSubjectId;
                   }
                   return subject === selectedSubjectId;
                });
      });
   }, [allStudents, selectedSubjectId]);

   useEffect(() => {
      if (teacherAssignedSubjects.length > 0 && !selectedSubjectId) {
         setSelectedSubjectId(teacherAssignedSubjects[0]._id);
      }
      if (teacherOwnedQuestionSets.length > 0 && !selectedQuestionSetId) {
         setSelectedQuestionSetId(teacherOwnedQuestionSets[0]._id);
      }
   }, [teacherAssignedSubjects, teacherOwnedQuestionSets, selectedSubjectId, selectedQuestionSetId]);

   // Select all eligible students by default when subject changes
   useEffect(() => {
      const eligibleIds = eligibleStudents.map(student => student._id);
      setAssignedStudentIds(eligibleIds);
   }, [eligibleStudents]);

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

   const handleStudentToggle = (studentId) => {
      setAssignedStudentIds(prev => {
         if (prev.includes(studentId)) {
            return prev.filter(id => id !== studentId);
         } else {
            return [...prev, studentId];
         }
      });
   };

   useEffect(() => {
      if (message) {
         const timer = setTimeout(() => setMessage(null), 5000);
         return () => clearTimeout(timer);
      }
   }, [message]);

   if (userLoading) {
      return <div>Loading...</div>;
   }

   return (
      <div className="py-36">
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
                           {exam.listSubjects
                              ? `${exam.subject.name} (${exam.subject.code})`
                              : 'N/A'}
                        </td>
                        <td>
                           {exam.questionSet
                              ? exam.questionSet.totalQuestions
                              : 'N/A'}
                        </td>
                        <td>{exam.durationMinutes} min</td>
                        <td>{new Date(exam.scheduledDate).toLocaleDateString()}</td>
                        <td>
                           {exam.assignedStudents && exam.assignedStudents.length > 0
                              ? exam.assignedStudents.map(s =>
                                 s.firstName
                                    ? `${s.firstName} ${s.lastName} (${s.registrationNo || ''})`
                                    : (s.user?.email || 'N/A')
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
                        <label><strong>Assign Students:</strong></label>
                        <p style={{ fontSize: '12px', color: '#666', marginTop: '5px' }}>
                           All students enrolled in the selected subject are selected by default. Click to deselect individual students.
                        </p>
                        {loadingStudents ? (
                           <p>Loading students...</p>
                        ) : errorStudents ? (
                           <p style={{ color: 'red' }}>{errorStudents}</p>
                        ) : eligibleStudents.length === 0 ? (
                           <p>No students are enrolled in the selected subject.</p>
                        ) : (
                           <div style={{
                              border: '1px solid #ccc',
                              borderRadius: '5px',
                              padding: '10px',
                              maxHeight: '200px',
                              overflowY: 'auto',
                              marginTop: '5px'
                           }}>
                              {eligibleStudents.map(studentProfile => (
                                 <div key={studentProfile._id} style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    padding: '8px',
                                    borderBottom: '1px solid #eee',
                                    backgroundColor: assignedStudentIds.includes(studentProfile._id) ? '#e8f5e8' : '#f9f9f9'
                                 }}>
                                    <span style={{ flex: 1 }}>
                                       {`${studentProfile.firstName} ${studentProfile.lastName} (${studentProfile.registrationNo || studentProfile.user?.email})`}
                                    </span>
                                    <button
                                       type="button"
                                       onClick={() => handleStudentToggle(studentProfile._id)}
                                       style={{
                                          backgroundColor: assignedStudentIds.includes(studentProfile._id) ? '#28a745' : '#dc3545',
                                          color: 'white',
                                          border: 'none',
                                          padding: '4px 12px',
                                          borderRadius: '3px',
                                          cursor: 'pointer',
                                          fontSize: '12px'
                                       }}
                                    >
                                       {assignedStudentIds.includes(studentProfile._id) ? 'Selected' : 'Deselected'}
                                    </button>
                                 </div>
                              ))}
                           </div>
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
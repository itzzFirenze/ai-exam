import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
   listSubjects,
   createSubject,
   updateSubject,
   deleteSubject,
   assignTeacherToSubject,
   removeTeacherFromSubject,
} from '../../redux/actions/subjectActions';
import { listCourses } from '../../redux/actions/courseActions';
import { listUsers } from '../../redux/actions/userActions';
import {
   SUBJECT_CREATE_RESET,
   SUBJECT_UPDATE_RESET,
   SUBJECT_ASSIGN_TEACHER_RESET,
   SUBJECT_REMOVE_TEACHER_RESET,
} from '../../redux/constants/subjectConstants';

const AdminSubjectManagement = () => {
   const [showModal, setShowModal] = useState(false);
   const [editMode, setEditMode] = useState(false);
   const [subjectId, setSubjectId] = useState(null);
   const [name, setName] = useState('');
   const [code, setCode] = useState('');
   const [courseId, setCourseId] = useState('');
   const [semester, setSemester] = useState('');

   const [showAssignRemoveModal, setShowAssignRemoveModal] = useState(false);
   const [currentSubjectForTeacher, setCurrentSubjectForTeacher] = useState(null);
   const [selectedTeacherId, setSelectedTeacherId] = useState('');
   const [teachers, setTeachers] = useState([]);

   const dispatch = useDispatch();
   const navigate = useNavigate();

   const userLogin = useSelector((state) => state.userLogin);
   const { userInfo } = userLogin;

   const subjectList = useSelector((state) => state.subjectList);
   const { loading: loadingSubjects, error: errorSubjects, subjects } = subjectList;

   const subjectCreate = useSelector((state) => state.subjectCreate);
   const { loading: loadingCreate, error: errorCreate, success: successCreate } = subjectCreate;

   const subjectUpdate = useSelector((state) => state.subjectUpdate);
   const { loading: loadingUpdate, error: errorUpdate, success: successUpdate } = subjectUpdate;

   const subjectDelete = useSelector((state) => state.subjectDelete);
   const { loading: loadingDelete, error: errorDelete, success: successDelete } = subjectDelete;

   const subjectAssignTeacher = useSelector((state) => state.subjectAssignTeacher);
   const { loading: loadingAssign, error: errorAssign, success: successAssign } = subjectAssignTeacher;

   const subjectRemoveTeacher = useSelector((state) => state.subjectRemoveTeacher);
   const { loading: loadingRemove, error: errorRemove, success: successRemove } = subjectRemoveTeacher;

   const courseList = useSelector((state) => state.courseList);
   const { courses } = courseList;

   const userList = useSelector((state) => state.userList);
   const { users: allUsers } = userList;


   // Fetch initial data (subjects, courses, teachers)
   useEffect(() => {
      if (userInfo && userInfo.role === 'admin') {
         dispatch(listSubjects());
         dispatch(listCourses());
         dispatch(listUsers());
      } else {
         navigate('/login');
      }
   }, [dispatch, navigate, userInfo]);

   // Refetch subjects after successful CRUD/assign/remove operations
   useEffect(() => {
      if (successCreate || successUpdate || successDelete || successAssign || successRemove) {
         setShowModal(false);
         setShowAssignRemoveModal(false);
         setEditMode(false);
         setSubjectId(null);
         setName('');
         setCode('');
         setCourseId('');
         setSemester('');
         setSelectedTeacherId('');
         setCurrentSubjectForTeacher(null);

         dispatch(listSubjects());
         dispatch({ type: SUBJECT_CREATE_RESET });
         dispatch({ type: SUBJECT_UPDATE_RESET });
         dispatch({ type: SUBJECT_ASSIGN_TEACHER_RESET });
         dispatch({ type: SUBJECT_REMOVE_TEACHER_RESET });
      }
   }, [dispatch, successCreate, successUpdate, successDelete, successAssign, successRemove]);

   useEffect(() => {
      if (allUsers && allUsers.length > 0) {
         const verifiedTeachers = allUsers.filter(user => user.role === 'teacher' && user.isVerified && user.profile);
         setTeachers(verifiedTeachers.map(user => user.profile));
         if (verifiedTeachers.length > 0) {
            setSelectedTeacherId(verifiedTeachers[0].profile._id);
         }
      }
   }, [allUsers]);


   const openCreateModal = () => {
      setEditMode(false);
      setSubjectId(null);
      setName('');
      setCode('');
      setCourseId(courses.length > 0 ? courses[0]._id : '');
      setSemester('');
      setShowModal(true);
   };

   const openEditModal = (subject) => {
      setEditMode(true);
      setSubjectId(subject._id);
      setName(subject.name);
      setCode(subject.code);
      setCourseId(subject.course._id);
      setSemester(subject.semester);
      setShowModal(true);
   };

   const openAssignRemoveModal = (subject) => {
      setCurrentSubjectForTeacher(subject);
      setShowAssignRemoveModal(true);
      setSelectedTeacherId(teachers.length > 0 ? teachers[0]._id : '');
   };

   const submitHandler = (e) => {
      e.preventDefault();
      const subjectData = { name, code, courseId, semester: Number(semester) };

      if (editMode) {
         dispatch(updateSubject({ ...subjectData, _id: subjectId }));
      } else {
         dispatch(createSubject(subjectData));
      }
   };

   const deleteHandler = (id) => {
      if (window.confirm('Are you sure you want to delete this subject?')) {
         dispatch(deleteSubject(id));
      }
   };

   const assignTeacherHandler = () => {
      if (currentSubjectForTeacher && selectedTeacherId) {
         dispatch(assignTeacherToSubject(currentSubjectForTeacher._id, selectedTeacherId));
      }
   };

   const removeTeacherHandler = () => {
      if (currentSubjectForTeacher && selectedTeacherId) {
         dispatch(removeTeacherFromSubject(currentSubjectForTeacher._id, selectedTeacherId));
      }
   };


   return (
      <div className='py-36'>
         <h1>Subject Management</h1>
         <button onClick={openCreateModal}>Create New Subject</button>

         {(loadingDelete || loadingAssign || loadingRemove) && <p>Processing...</p>}
         {(errorDelete || errorAssign || errorRemove) && <p style={{ color: 'red' }}>{errorDelete || errorAssign || errorRemove}</p>}
         {errorSubjects && <p style={{ color: 'red' }}>{errorSubjects}</p>}

         {loadingSubjects ? (
            <p>Loading subjects...</p>
         ) : (
            <table border="1" style={{ width: '100%', borderCollapse: 'collapse', marginTop: '20px' }}>
               <thead>
                  <tr>
                     <th>ID</th>
                     <th>Name</th>
                     <th>Code</th>
                     <th>Course</th>
                     <th>Semester</th>
                     <th>Assigned Teachers</th>
                     <th>Actions</th>
                  </tr>
               </thead>
               <tbody>
                  {subjects.map((subject) => (
                     <tr key={subject._id}>
                        <td>{subject._id}</td>
                        <td>{subject.name}</td>
                        <td>{subject.code}</td>
                        <td>{subject.course ? `${subject.course.name} (${subject.course.code})` : 'N/A'}</td>
                        <td>{subject.semester}</td>
                        <td>
                           {subject.assignedTeachers && subject.assignedTeachers.length > 0
                              ? subject.assignedTeachers.map(t => `${t.firstName} ${t.lastName}`).join(', ')
                              : 'None'}
                        </td>
                        <td>
                           <button onClick={() => openEditModal(subject)}>Edit</button>
                           <button onClick={() => openAssignRemoveModal(subject)} style={{ marginLeft: '10px' }}>Assign/Remove Teacher</button>
                           <button onClick={() => deleteHandler(subject._id)} style={{ marginLeft: '10px' }}>Delete</button>
                        </td>
                     </tr>
                  ))}
               </tbody>
            </table>
         )}

         {showModal && (
            <div style={modalOverlayStyle}>
               <div style={modalContentStyle}>
                  <h2>{editMode ? 'Edit Subject' : 'Create New Subject'}</h2>
                  {(loadingCreate || loadingUpdate) && <p>Loading...</p>}
                  {(errorCreate || errorUpdate) && <p style={{ color: 'red' }}>{errorCreate || errorUpdate}</p>}
                  <form onSubmit={submitHandler}>
                     <div>
                        <label>Name:</label>
                        <input type="text" value={name} onChange={(e) => setName(e.target.value)} required />
                     </div>
                     <div>
                        <label>Code:</label>
                        <input type="text" value={code} onChange={(e) => setCode(e.target.value)} required />
                     </div>
                     <div>
                        <label>Course:</label>
                        <select value={courseId} onChange={(e) => setCourseId(e.target.value)} required>
                           {courses.length === 0 ? (
                              <option value="">Loading courses...</option>
                           ) : (
                              courses.map((c) => (
                                 <option key={c._id} value={c._id}>
                                    {c.name} ({c.code})
                                 </option>
                              ))
                           )}
                        </select>
                     </div>
                     <div>
                        <label>Semester:</label>
                        <input type="number" value={semester} onChange={(e) => setSemester(e.target.value)} required min="1" />
                     </div>
                     <button type="submit" disabled={loadingCreate || loadingUpdate}>
                        {editMode ? 'Update Subject' : 'Create Subject'}
                     </button>
                     <button type="button" onClick={() => setShowModal(false)} style={{ marginLeft: '10px' }}>
                        Cancel
                     </button>
                  </form>
               </div>
            </div>
         )}

         {showAssignRemoveModal && currentSubjectForTeacher && (
            <div style={modalOverlayStyle}>
               <div style={modalContentStyle}>
                  <h2>Manage Teachers for "{currentSubjectForTeacher.name}"</h2>
                  {(loadingAssign || loadingRemove) && <p>Processing...</p>}
                  {(errorAssign || errorRemove) && <p style={{ color: 'red' }}>{errorAssign || errorRemove}</p>}
                  <div>
                     <label>Select Teacher:</label>
                     <select value={selectedTeacherId} onChange={(e) => setSelectedTeacherId(e.target.value)} required>
                        {teachers.length === 0 ? (
                           <option value="">No verified teachers found.</option>
                        ) : (
                           teachers.map((t) => (
                              <option key={t._id} value={t._id}>
                                 {t.firstName} {t.lastName} ({t.teacherId})
                              </option>
                           ))
                        )}
                     </select>
                  </div>
                  <div style={{ marginTop: '20px' }}>
                     <button onClick={assignTeacherHandler} disabled={loadingAssign || loadingRemove || !selectedTeacherId}>
                        Assign Teacher
                     </button>
                     <button onClick={removeTeacherHandler} disabled={loadingAssign || loadingRemove || !selectedTeacherId} style={{ marginLeft: '10px' }}>
                        Remove Teacher
                     </button>
                     <button type="button" onClick={() => setShowAssignRemoveModal(false)} style={{ marginLeft: '10px' }}>
                        Close
                     </button>
                  </div>
                  <div style={{ marginTop: '15px', borderTop: '1px solid #eee', paddingTop: '10px' }}>
                     <h3>Currently Assigned:</h3>
                     {currentSubjectForTeacher.assignedTeachers && currentSubjectForTeacher.assignedTeachers.length > 0 ? (
                        <ul>
                           {currentSubjectForTeacher.assignedTeachers.map(t => (
                              <li key={t._id}>{t.firstName} {t.lastName} ({t.teacherId})</li>
                           ))}
                        </ul>
                     ) : (
                        <p>No teachers assigned yet.</p>
                     )}
                  </div>
               </div>
            </div>
         )}
      </div>
   );
};

const modalOverlayStyle = {
   position: 'fixed',
   top: 0, left: 0, right: 0, bottom: 0,
   background: 'rgba(0,0,0,0.5)',
   display: 'flex',
   justifyContent: 'center',
   alignItems: 'center',
   zIndex: 1000,
};

const modalContentStyle = {
   background: '#fff',
   padding: '30px',
   borderRadius: '8px',
   maxWidth: '500px',
   width: '90%',
   boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
   zIndex: 1001,
};

export default AdminSubjectManagement;
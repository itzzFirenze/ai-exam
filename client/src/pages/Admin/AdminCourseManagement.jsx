import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { listCourses, createCourse, updateCourse, deleteCourse } from '../../redux/actions/courseActions';
import { COURSE_CREATE_RESET, COURSE_UPDATE_RESET } from '../../redux/constants/courseConstants';

const AdminCourseManagement = () => {
  const [showModal, setShowModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [courseId, setCourseId] = useState(null);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [durationYears, setDurationYears] = useState('');
  const [semestersPerYear, setSemestersPerYear] = useState('');
  const [coordinator, setCoordinator] = useState('');

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const userLogin = useSelector((state) => state.userLogin);
  const { userInfo } = userLogin;

  const courseList = useSelector((state) => state.courseList);
  const { loading: loadingCourses, error: errorCourses, courses } = courseList;

  const courseCreate = useSelector((state) => state.courseCreate);
  const { loading: loadingCreate, error: errorCreate, success: successCreate } = courseCreate;

  const courseUpdate = useSelector((state) => state.courseUpdate);
  const { loading: loadingUpdate, error: errorUpdate, success: successUpdate } = courseUpdate;

  const courseDelete = useSelector((state) => state.courseDelete);
  const { loading: loadingDelete, error: errorDelete, success: successDelete } = courseDelete;

  useEffect(() => {
    if (userInfo && userInfo.role === 'admin') {
      dispatch(listCourses());
    } else {
      navigate('/login');
    }

    // Refetch courses after successful create, update, or delete
    if (successCreate || successUpdate || successDelete) {
      setShowModal(false);
      setEditMode(false);
      setCourseId(null);
      setName('');
      setCode('');
      setDurationYears('');
      setSemestersPerYear('');
      setCoordinator('');

      dispatch(listCourses());
      dispatch({ type: COURSE_CREATE_RESET });
      dispatch({ type: COURSE_UPDATE_RESET });
    }
  }, [dispatch, navigate, userInfo, successCreate, successUpdate, successDelete]);

  const openCreateModal = () => {
    setEditMode(false);
    setCourseId(null);
    setName('');
    setCode('');
    setDurationYears('');
    setSemestersPerYear('');
    setCoordinator('');
    setShowModal(true);
  };

  const openEditModal = (course) => {
    setEditMode(true);
    setCourseId(course._id);
    setName(course.name);
    setCode(course.code);
    setDurationYears(course.durationYears);
    setSemestersPerYear(course.semestersPerYear);
    setCoordinator(course.coordinator?._id || '');
    setShowModal(true);
  };

  const submitHandler = (e) => {
    e.preventDefault();
    const courseData = { name, code, durationYears: Number(durationYears), semestersPerYear: Number(semestersPerYear) };
    if (coordinator) {
        courseData.coordinator = coordinator;
    }

    if (editMode) {
      dispatch(updateCourse({ ...courseData, _id: courseId }));
    } else {
      dispatch(createCourse(courseData));
    }
  };

  const deleteHandler = (id) => {
    if (window.confirm('Are you sure you want to delete this course?')) {
      dispatch(deleteCourse(id));
    }
  };

  return (
    <div className='py-36'>
      <h1>Course Management</h1>
      <button onClick={openCreateModal}>Create New Course</button>

      {loadingDelete && <p>Deleting course...</p>}
      {errorDelete && <p style={{ color: 'red' }}>{errorDelete}</p>}
      {errorCourses && <p style={{ color: 'red' }}>{errorCourses}</p>}

      {loadingCourses ? (
        <p>Loading courses...</p>
      ) : (
        <table border="1" style={{ width: '100%', borderCollapse: 'collapse', marginTop: '20px' }}>
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Code</th>
              <th>Duration (Years)</th>
              <th>Semesters/Year</th>
              <th>Coordinator</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {courses.map((course) => (
              <tr key={course._id}>
                <td>{course._id}</td>
                <td>{course.name}</td>
                <td>{course.code}</td>
                <td>{course.durationYears}</td>
                <td>{course.semestersPerYear}</td>
                <td>
                  {course.coordinator ? `${course.coordinator.firstName} ${course.coordinator.lastName}` : 'N/A'}
                </td>
                <td>
                  <button onClick={() => openEditModal(course)}>Edit</button>
                  <button onClick={() => deleteHandler(course._id)} style={{ marginLeft: '10px' }}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {showModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.5)', display: 'flex',
          justifyContent: 'center', alignItems: 'center'
        }}>
          <div style={{ background: '#fff', padding: '20px', borderRadius: '8px' }}>
            <h2>{editMode ? 'Edit Course' : 'Create New Course'}</h2>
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
                <label>Duration (Years):</label>
                <input type="number" value={durationYears} onChange={(e) => setDurationYears(e.target.value)} required min="1" />
              </div>
              <div>
                <label>Semesters/Year:</label>
                <input type="number" value={semestersPerYear} onChange={(e) => setSemestersPerYear(e.target.value)} required min="1" />
              </div>
              <div>
                <label>Coordinator ID (Optional):</label>
                <input type="text" value={coordinator} onChange={(e) => setCoordinator(e.target.value)} placeholder="Teacher Profile ID" />
              </div>
              <button type="submit" disabled={loadingCreate || loadingUpdate}>
                {editMode ? 'Update Course' : 'Create Course'}
              </button>
              <button type="button" onClick={() => setShowModal(false)} style={{ marginLeft: '10px' }}>
                Cancel
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCourseManagement;
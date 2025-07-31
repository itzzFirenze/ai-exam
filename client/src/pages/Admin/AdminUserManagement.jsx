import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { listUsers, deleteUser, verifyTeacher } from '../../redux/actions/userActions';
import { USER_DELETE_SUCCESS, TEACHER_VERIFY_SUCCESS } from '../../redux/constants/userConstants';

const AdminUserManagement = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const userLogin = useSelector((state) => state.userLogin);
  const { userInfo } = userLogin;

  const userList = useSelector((state) => state.userList);
  const { loading: loadingUsers, error: errorUsers, users } = userList;

  const userDelete = useSelector((state) => state.userDelete);
  const { loading: loadingDelete, error: errorDelete, success: successDelete } = userDelete;

  const teacherVerify = useSelector((state) => state.teacherVerify);
  const { loading: loadingVerify, error: errorVerify, success: successVerify } = teacherVerify;


  useEffect(() => {
    if (userInfo && userInfo.role === 'admin') {
      dispatch(listUsers());
    } else {
      navigate('/login');
    }

    if (successDelete || successVerify) {
      dispatch(listUsers());
      if (successDelete) { dispatch({ type: USER_DELETE_SUCCESS, payload: false }); }
      if (successVerify) { dispatch({ type: TEACHER_VERIFY_SUCCESS, payload: false }); }
    }
  }, [dispatch, navigate, userInfo, successDelete, successVerify]);

  const deleteHandler = (id) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      dispatch(deleteUser(id));
    }
  };

  const verifyTeacherHandler = (id) => {
    if (window.confirm('Are you sure you want to verify this teacher?')) {
      dispatch(verifyTeacher(id));
    }
  };

  return (
    <div className='py-36'>
      <h1>User Management</h1>
      {loadingDelete && <p>Deleting user...</p>}
      {errorDelete && <p style={{ color: 'red' }}>{errorDelete}</p>}
      {loadingVerify && <p>Verifying teacher...</p>}
      {errorVerify && <p style={{ color: 'red' }}>{errorVerify}</p>}

      {loadingUsers ? (
        <p>Loading users...</p>
      ) : errorUsers ? (
        <p style={{ color: 'red' }}>{errorUsers}</p>
      ) : (
        <table border="1" style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th>ID</th>
              <th>Email</th>
              <th>Role</th>
              <th>Verified</th>
              <th>Full Name</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user._id}>
                <td>{user._id}</td>
                <td>{user.email}</td>
                <td>{user.role}</td>
                <td>{user.role === 'teacher' ? (user.isVerified ? 'Yes' : 'No') : 'N/A'}</td>
                <td>
                  {user.profile ? (
                    user.profile.firstName + ' ' + user.profile.lastName
                  ) : (
                    'N/A'
                  )}
                </td>
                <td>
                  {user.role === 'teacher' && !user.isVerified && (
                    <button onClick={() => verifyTeacherHandler(user._id)} disabled={loadingVerify}>
                      Verify
                    </button>
                  )}
                  {user.role !== 'admin' && (
                    <button onClick={() => deleteHandler(user._id)} disabled={loadingDelete} style={{ marginLeft: '10px' }}>
                      Delete
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default AdminUserManagement;
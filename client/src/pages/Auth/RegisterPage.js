// client/src/pages/Auth/RegisterPage.js
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { register } from '../../redux/actions/authActions';
import axios from 'axios'; // For fetching courses

const RegisterPage = () => {
  const [role, setRole] = useState('student');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState(null); // For local messages like password mismatch

  // Student-specific fields
  const [registrationNo, setRegistrationNo] = useState('');
  const [courseId, setCourseId] = useState('');
  const [currentSemester, setCurrentSemester] = useState('');
  const [courses, setCourses] = useState([]); // To store fetched courses

  // Teacher-specific fields
  const [teacherId, setTeacherId] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [department, setDepartment] = useState('');

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const userRegister = useSelector((state) => state.userRegister);
  const { loading, error, success, userInfo } = userRegister;

  // Fetch courses for student registration dropdown
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        // Note: This GET /api/courses route is protected.
        // In a real app, if registration is fully public, this route might need to be public or
        // you might fetch a limited list of course names/IDs via a public endpoint.
        // For now, it's public after login, but for a new user, they aren't logged in.
        // Temporarily, we can assume public access for course list or handle it after initial setup.
        // Let's make it public for now on backend if needed, or get course list after user is logged in (not ideal for initial register).
        // For current testing, assume you already have a Course ID.
        // For now, let's fetch courses without auth token, assuming the API for courses list
        // should be publicly accessible for registration purposes.
        // Or, you can manually use a pre-existing Course ID for testing
        const { data } = await axios.get('/api/courses'); // Assuming this is public or accessible
        setCourses(data);
        if (data.length > 0) {
          setCourseId(data[0]._id); // Set default course
        }
      } catch (error) {
        console.error('Error fetching courses:', error);
        // Handle error, e.g., display message
        setMessage('Error loading courses. Please try again later.');
      }
    };
    fetchCourses();
  }, []);

  useEffect(() => {
    if (success) {
      if (role === 'student') {
        navigate('/student/dashboard'); // Auto-login and redirect for students
      } else if (role === 'teacher') {
        setMessage('Teacher registration submitted successfully. Awaiting Admin verification.');
        // Optionally clear form or redirect to login after showing message
        // navigate('/login');
      }
    }
  }, [navigate, success, role]);

  const submitHandler = (e) => {
    e.preventDefault();
    setMessage(null); // Clear previous messages

    if (password !== confirmPassword) {
      setMessage('Passwords do not match');
      return;
    }

    let userData = {
      firstName,
      lastName,
      email,
      password,
    };

    if (role === 'student') {
      userData = {
        ...userData,
        registrationNo,
        courseId,
        currentSemester: Number(currentSemester),
      };
    } else if (role === 'teacher') {
      userData = {
        ...userData,
        teacherId,
        contactEmail: contactEmail || email, // Use contactEmail if provided, else main email
        phone,
        department,
      };
    }

    dispatch(register(userData, role));
  };

  return (
    <div>
      <h2>Register</h2>
      {message && <p style={{ color: message.includes('match') ? 'red' : 'green' }}>{message}</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}
      {loading && <p>Loading...</p>}
      <form onSubmit={submitHandler}>
        <div>
          <label htmlFor="role">Register as:</label>
          <select id="role" name="role" value={role} onChange={(e) => setRole(e.target.value)}>
            <option value="student">Student</option>
            <option value="teacher">Teacher</option>
          </select>
        </div>

        <div>
          <label htmlFor="firstName">First Name:</label>
          <input type="text" id="firstName" name="firstName" value={firstName} onChange={(e) => setFirstName(e.target.value)} required />
        </div>
        <div>
          <label htmlFor="lastName">Last Name:</label>
          <input type="text" id="lastName" name="lastName" value={lastName} onChange={(e) => setLastName(e.target.value)} required />
        </div>
        <div>
          <label htmlFor="email">Email:</label>
          <input type="email" id="email" name="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <div>
          <label htmlFor="password">Password:</label>
          <input type="password" id="password" name="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </div>
        <div>
          <label htmlFor="confirmPassword">Confirm Password:</label>
          <input type="password" id="confirmPassword" name="confirmPassword" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />
        </div>

        {role === 'student' && (
          <>
            <div>
              <label htmlFor="registrationNo">Registration No.:</label>
              <input type="text" id="registrationNo" name="registrationNo" value={registrationNo} onChange={(e) => setRegistrationNo(e.target.value)} required />
            </div>
            <div>
              <label htmlFor="course">Course:</label>
              <select id="course" name="course" value={courseId} onChange={(e) => setCourseId(e.target.value)} required>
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
              <label htmlFor="currentSemester">Current Semester:</label>
              <input type="number" id="currentSemester" name="currentSemester" value={currentSemester} onChange={(e) => setCurrentSemester(e.target.value)} required min="1" />
            </div>
          </>
        )}

        {role === 'teacher' && (
          <>
            <div>
              <label htmlFor="teacherId">Teacher ID:</label>
              <input type="text" id="teacherId" name="teacherId" value={teacherId} onChange={(e) => setTeacherId(e.target.value)} required />
            </div>
            <div>
              <label htmlFor="contactEmail">Contact Email (Optional):</label>
              <input type="email" id="contactEmail" name="contactEmail" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} />
            </div>
            <div>
              <label htmlFor="phone">Phone (Optional):</label>
              <input type="tel" id="phone" name="phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
            <div>
              <label htmlFor="department">Department (Optional):</label>
              <input type="text" id="department" name="department" value={department} onChange={(e) => setDepartment(e.target.value)} />
            </div>
          </>
        )}

        <button type="submit" disabled={loading}>
          Register
        </button>
      </form>
      <p>
        Already have an account? <Link to="/login">Login here</Link>
      </p>
    </div>
  );
};

export default RegisterPage;
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import Message from '../../components/Message';
import Loader from '../../components/Loader';
import {
   getStudentSubjects,
   getAvailableSubjects,
   updateStudentSubjects
} from '../../redux/actions/subjectActions';

const StudentMySubjects = () => {
   const dispatch = useDispatch();
   const navigate = useNavigate();

   const userLogin = useSelector((state) => state.userLogin);
   const { userInfo } = userLogin;

   const studentSubjects = useSelector((state) => state.studentSubjects);
   const { loading: subjectsLoading, error: subjectsError, subjects: enrolledSubjects } = studentSubjects;

   const availableSubjects = useSelector((state) => state.availableSubjects);
   const { loading: availableLoading, error: availableError, subjects: allSubjects } = availableSubjects;

   const subjectUpdate = useSelector((state) => state.studentSubjectUpdate);
   const { loading: updateLoading, error: updateError, success: updateSuccess } = subjectUpdate;

   const [selectedSubjects, setSelectedSubjects] = useState([]);
   const [hasChanges, setHasChanges] = useState(false);

   useEffect(() => {
      if (!userInfo || userInfo.role !== 'student') {
         navigate('/login');
      } else {
         
         // Fetch student's current subjects
         dispatch(getStudentSubjects());
         
         // Get course ID properly - handle both cases where course might be populated or just an ID
         const courseId = userInfo.profile?.course?._id || userInfo.profile?.course;
         const semester = userInfo.profile?.currentSemester;
         
         if (courseId && semester) {
            dispatch(getAvailableSubjects(courseId, semester));
         } else {
            console.warn('Missing course ID or semester:', { courseId, semester });
            // Try to fetch without parameters - your backend can use student's own course/semester
            dispatch(getAvailableSubjects());
         }
      }
   }, [dispatch, navigate, userInfo]);

   // Set initial selected subjects when enrolled subjects are loaded
   useEffect(() => {
      if (enrolledSubjects && enrolledSubjects.length > 0) {
         setSelectedSubjects(enrolledSubjects.map(subject => subject._id));
      }
   }, [enrolledSubjects]);

   // Handle successful update
   useEffect(() => {
      if (updateSuccess) {
         setHasChanges(false);
         // Refresh the data
         dispatch(getStudentSubjects());
      }
   }, [updateSuccess, dispatch]);

   const handleSubjectToggle = (subjectId) => {
      setSelectedSubjects(prev => {
         let newSelection;
         if (prev.includes(subjectId)) {
            // Remove subject
            newSelection = prev.filter(id => id !== subjectId);
         } else {
            // Add subject (only if less than 4)
            if (prev.length < 4) {
               newSelection = [...prev, subjectId];
            } else {
               alert('You can only select maximum 4 subjects');
               return prev;
            }
         }

         // Check if there are changes
         const originalIds = enrolledSubjects ? enrolledSubjects.map(s => s._id).sort() : [];
         const newIds = newSelection.sort();
         setHasChanges(JSON.stringify(originalIds) !== JSON.stringify(newIds));

         return newSelection;
      });
   };

   const handleSaveChanges = () => {
      if (selectedSubjects.length === 0) {
         if (!window.confirm('Are you sure you want to remove all subjects? This will affect your exam allocations.')) {
            return;
         }
      }
      dispatch(updateStudentSubjects(selectedSubjects));
   };

   const handleReset = () => {
      if (enrolledSubjects) {
         setSelectedSubjects(enrolledSubjects.map(subject => subject._id));
         setHasChanges(false);
      }
   };

   if (subjectsLoading || availableLoading) {
      return <Loader />;
   }

   if (subjectsError) {
      return <Message variant='danger'>{subjectsError}</Message>;
   }

   if (availableError) {
      return <Message variant='danger'>{availableError}</Message>;
   }

   return (
      <div className="container py-36">
         <div className="row">
            <div className="col-12">
               <div className="d-flex justify-content-between align-items-center mb-4">
                  <h1 className="h2 text-primary fw-bold">My Subjects</h1>
                  <Link to="/student/dashboard" className="btn btn-outline-secondary">
                     <i className="fas fa-arrow-left me-2"></i>Back to Dashboard
                  </Link>
               </div>

               {/* Student Info Card */}
               <div className="card shadow-sm mb-4">
                  <div className="card-header bg-light">
                     <h5 className="mb-0">Student Information</h5>
                  </div>
                  <div className="card-body">
                     <div className="row">
                        <div className="col-md-6">
                           <p><strong>Name:</strong> {userInfo?.profile?.firstName} {userInfo?.profile?.lastName}</p>
                           <p><strong>Registration No:</strong> {userInfo?.profile?.registrationNo}</p>
                        </div>
                        <div className="col-md-6">
                           <p><strong>Course:</strong> {userInfo?.profile?.course?.name || 'N/A'}</p>
                           <p><strong>Current Semester:</strong> {userInfo?.profile?.currentSemester}</p>
                        </div>
                     </div>
                  </div>
               </div>

               {/* Subject Selection Card */}
               <div className="card shadow-sm mb-4">
                  <div className="card-header bg-light d-flex justify-content-between align-items-center">
                     <h5 className="mb-0">Available Subjects for Your Course & Semester</h5>
                     <div className="text-muted">
                        <small>Selected: {selectedSubjects.length}/4</small>
                     </div>
                  </div>
                  <div className="card-body">
                     {updateError && (
                        <Message variant='danger'>{updateError}</Message>
                     )}

                     {updateSuccess && (
                        <Message variant='success'>
                           Your subject selection has been updated successfully!
                        </Message>
                     )}

                     <div className="alert alert-info mb-4">
                        <i className="fas fa-info-circle me-2"></i>
                        <strong>Instructions:</strong>
                        <ul className="mb-0 mt-2">
                           <li>You can select maximum 4 subjects for your current semester</li>
                           <li>Selected subjects will determine which exams are allocated to you</li>
                           <li>You can change your selection anytime before exams are published</li>
                           <li>Click "Save Changes" to confirm your selection</li>
                        </ul>
                     </div>

                     {allSubjects && allSubjects.length > 0 ? (
                        <div className="row">
                           {allSubjects.map((subject) => (
                              <div key={subject._id} className="col-md-6 col-lg-4 mb-3">
                                 <div className={`card h-100 ${selectedSubjects.includes(subject._id) ? 'border-success' : 'border-light'}`}>
                                    <div className="card-body">
                                       <div className="form-check">
                                          <input
                                             className="form-check-input"
                                             type="checkbox"
                                             id={`subject-${subject._id}`}
                                             checked={selectedSubjects.includes(subject._id)}
                                             onChange={() => handleSubjectToggle(subject._id)}
                                             disabled={
                                                updateLoading ||
                                                (!selectedSubjects.includes(subject._id) && selectedSubjects.length >= 4)
                                             }
                                          />
                                          <label className="form-check-label w-100" htmlFor={`subject-${subject._id}`}>
                                             <h6 className="card-title mb-2">{subject.code}</h6>
                                             <p className="card-text text-muted small mb-2">{subject.name}</p>
                                             <div className="d-flex justify-content-between align-items-center">
                                                <small className="text-muted">Sem {subject.semester}</small>
                                                {selectedSubjects.includes(subject._id) && (
                                                   <span className="badge bg-success">
                                                      <i className="fas fa-check me-1"></i>Selected
                                                   </span>
                                                )}
                                             </div>
                                          </label>
                                       </div>
                                    </div>
                                 </div>
                              </div>
                           ))}
                        </div>
                     ) : (
                        <Message variant='info'>
                           No subjects available for your course and semester. Please contact your academic advisor.
                        </Message>
                     )}

                     {/* Action Buttons */}
                     {allSubjects && allSubjects.length > 0 && (
                        <div className="d-flex justify-content-between align-items-center mt-4 pt-3 border-top">
                           <div>
                              <small className="text-muted">
                                 {selectedSubjects.length === 0 && "Select at least one subject"}
                                 {selectedSubjects.length === 4 && "Maximum subjects selected"}
                                 {selectedSubjects.length > 0 && selectedSubjects.length < 4 &&
                                    `You can select ${4 - selectedSubjects.length} more subject(s)`}
                              </small>
                           </div>
                           <div>
                              {hasChanges && (
                                 <>
                                    <button
                                       className="btn btn-outline-secondary me-2"
                                       onClick={handleReset}
                                       disabled={updateLoading}
                                    >
                                       <i className="fas fa-undo me-2"></i>Reset
                                    </button>
                                    <button
                                       className="btn btn-success"
                                       onClick={handleSaveChanges}
                                       disabled={updateLoading || selectedSubjects.length === 0}
                                    >
                                       {updateLoading ? (
                                          <>
                                             <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                                             Saving...
                                          </>
                                       ) : (
                                          <>
                                             <i className="fas fa-save me-2"></i>Save Changes
                                          </>
                                       )}
                                    </button>
                                 </>
                              )}
                              {!hasChanges && (
                                 <span className="text-success">
                                    <i className="fas fa-check me-2"></i>All changes saved
                                 </span>
                              )}
                           </div>
                        </div>
                     )}
                  </div>
               </div>

               {/* Currently Enrolled Subjects */}
               {enrolledSubjects && enrolledSubjects.length > 0 && (
                  <div className="card shadow-sm">
                     <div className="card-header bg-light">
                        <h5 className="mb-0">Currently Enrolled Subjects ({enrolledSubjects.length})</h5>
                     </div>
                     <div className="card-body">
                        <div className="row">
                           {enrolledSubjects.map((subject) => (
                              <div key={subject._id} className="col-md-6 col-lg-3 mb-3">
                                 <div className="card border-success">
                                    <div className="card-body text-center">
                                       <h6 className="card-title text-success">{subject.code}</h6>
                                       <p className="card-text small text-muted">{subject.name}</p>
                                       <span className="badge bg-success">
                                          <i className="fas fa-graduation-cap me-1"></i>Enrolled
                                       </span>
                                    </div>
                                 </div>
                              </div>
                           ))}
                        </div>
                     </div>
                  </div>
               )}
            </div>
         </div>
      </div>
   );
};

export default StudentMySubjects;
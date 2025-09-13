require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path'); // Import the 'path' module

const connectDB = require('./config/db');

const app = express();
const PORT = process.env.PORT || 5000;


require('./models/User');
require('./models/Teacher');
require('./models/Student');
require('./models/Course');
require('./models/Subject');
require('./models/Question');
require('./models/QuestionSet');
require('./models/Exam');
require('./models/ExamAttempt');
require('./models/Revaluation');


app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());

connectDB();

// Your API routes
app.use('/api/admin', require('./routes/userRoutes'));
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api', require('./routes/courseSubjectRoutes'));
app.use('/api/teachers', require('./routes/teacherRoutes'));
app.use('/api/students', require('./routes/studentRoutes'));

// ------------------- NEW CODE TO ADD -------------------

// Step 1: Serve static files from the React build folder.
// This needs to be done before the catch-all route.
app.use(express.static(path.join(__dirname, '..', 'client', 'build')));

// Step 2: The "catch-all" handler: for any request that doesn't
// match a defined API route, send back the main index.html file.
app.get(/^(?!\/api).*$/, (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'client', 'build', 'index.html'));
});

// --------------------------------------------------------

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
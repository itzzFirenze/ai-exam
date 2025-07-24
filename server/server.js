require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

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


// --- Middleware ---
app.use(express.json()); // Body parser for JSON data (parses incoming JSON request bodies)
app.use(express.urlencoded({ extended: true })); // Body parser for URL-encoded data (useful for form submissions)
app.use(cors());

// --- Database Connection ---
connectDB();

// --- Basic Route (for testing if server is running) ---
app.get('/', (req, res) => {
    res.send('API is running...');
});

// --- Mount Routes 
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api', require('./routes/courseSubjectRoutes'));
app.use('/api/teachers', require('./routes/teacherRoutes'));
app.use('/api/students', require('./routes/studentRoutes'));

// --- Start the server ---
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
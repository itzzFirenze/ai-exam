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


app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());

connectDB();

app.get('/', (req, res) => {
    res.send('API is running...');
});

app.use('/api/admin', require('./routes/userRoutes'));
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api', require('./routes/courseSubjectRoutes'));
app.use('/api/teachers', require('./routes/teacherRoutes'));
app.use('/api/students', require('./routes/studentRoutes'));

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
// server/server.js
require('dotenv').config(); // Load environment variables from .env file first
console.log('--- Server JWT_SECRET in use ---:', process.env.JWT_SECRET);

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors'); // Import cors

const connectDB = require('./config/db'); // Import the DB connection function

const app = express();
const PORT = process.env.PORT || 5000; // Use port from .env or default to 5000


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
app.use(cors()); // Enable CORS for all routes (allows your React frontend to communicate)

// --- Database Connection ---
connectDB(); // Call the function to connect to MongoDB

// --- Basic Route (for testing if server is running) ---
app.get('/', (req, res) => {
    res.send('API is running...');
});

// --- Mount Routes (will add these later) ---
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api', require('./routes/courseSubjectRoutes'));
// etc.

// --- Error Handling Middleware (optional, but good practice) ---
// app.use(require('./middleware/errorMiddleware')); // If you create a custom error handler

// --- Start the server ---
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
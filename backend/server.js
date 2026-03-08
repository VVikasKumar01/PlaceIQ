const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: '5mb' }));

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/student', require('./routes/studentRoutes'));
app.use('/api/company', require('./routes/companyRoutes'));
app.use('/api/assessment', require('./routes/assessmentRoutes'));
app.use('/api/resume', require('./routes/resumeRoutes'));

// Default route
app.get('/', (req, res) => {
  res.send('PlaceIQ API is running.');
});

// Start server immediately (don't wait for MongoDB)
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

// Connect to MongoDB (non-blocking)
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/placeiq';
mongoose
  .connect(MONGO_URI, { serverSelectionTimeoutMS: 10000, connectTimeoutMS: 10000 })
  .then(() => console.log('Connected to MongoDB'))
  .catch((err) => {
    console.error('MongoDB connection error:', err.message);
    console.error('Hint: Make sure your current IP is whitelisted in MongoDB Atlas Network Access settings.');
  });

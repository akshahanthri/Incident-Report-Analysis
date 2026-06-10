const express = require('express');
const cors = require('cors');
const path = require('path');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const authRoutes = require('./routes/authRoutes');
const incidentRoutes = require('./routes/incidentRoutes');
const analysisRoutes = require('./routes/analysisRoutes');
const reportRoutes = require('./routes/reportRoutes');
const auditRoutes = require('./routes/auditRoutes');
const settingsRoutes = require('./routes/settingsRoutes');
const chatRoutes = require('./routes/chatRoutes');
const trendsRoutes = require('./routes/trendsRoutes');

const app = express();

// Apply security headers
app.use(helmet({
  crossOriginResourcePolicy: false, // Ensure local assets like uploaded docs or images can be served without issues
}));

// Define rate limiters
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200, // limit each IP to 200 requests per windowMs
  standardHeaders: true, 
  legacyHeaders: false, 
  message: { error: { message: 'Too many requests from this IP, please try again after 15 minutes' } }
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 30, // limit each IP to 30 requests per windowMs
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: { message: 'Too many authentication attempts, please try again after 15 minutes' } }
});

const analysisLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 15, // limit each IP to 15 analysis requests per windowMs to protect LLM endpoints
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: { message: 'Too many analysis requests, please try again after 15 minutes' } }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Apply rate limiters
app.use('/api', generalLimiter);
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);
app.use('/api/analyze', analysisLimiter);

// Serve static upload directory if files are uploaded
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Routes Setup
app.use('/api/auth', authRoutes);
app.use('/api/incidents', incidentRoutes);
app.use('/api', analysisRoutes); // Matches POST /api/analyze and GET /api/analysis/:id
app.use('/api/reports', reportRoutes);
app.use('/api/audit-logs', auditRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/trends', trendsRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date() });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Unhandled Error:', err.stack || err.message || err);
  res.status(err.status || 500).json({
    error: {
      message: err.message || 'An internal server error occurred',
      details: process.env.NODE_ENV === 'development' ? err.stack : undefined
    }
  });
});

module.exports = app;

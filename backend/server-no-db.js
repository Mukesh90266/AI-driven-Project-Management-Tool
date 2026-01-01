const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const app = express();

// Security middleware
app.use(helmet());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use(limiter);

// CORS configuration
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true
}));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    database: 'Not connected - MongoDB setup required',
    message: 'Backend is running. Set up MongoDB for full functionality.'
  });
});

// Mock auth endpoints for testing
app.post('/api/auth/register', (req, res) => {
  res.status(503).json({ 
    message: 'Database not connected. Please set up MongoDB to register users.',
    setup_instructions: 'Run setup-mongodb-atlas.bat or install-mongodb-local.bat'
  });
});

app.post('/api/auth/login', (req, res) => {
  res.status(503).json({ 
    message: 'Database not connected. Please set up MongoDB to login.',
    setup_instructions: 'Run setup-mongodb-atlas.bat or install-mongodb-local.bat'
  });
});

// Mock endpoints for other routes
app.use('/api/*', (req, res) => {
  res.status(503).json({ 
    message: 'Database not connected. Please set up MongoDB for full functionality.',
    endpoint: req.originalUrl,
    method: req.method,
    setup_instructions: 'Run setup-mongodb-atlas.bat or install-mongodb-local.bat'
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    message: 'Something went wrong!', 
    error: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error' 
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`🌐 Environment: ${process.env.NODE_ENV}`);
  console.log(`⚠️  MongoDB not connected - limited functionality`);
  console.log(`💡 To set up database:`);
  console.log(`   - Cloud: Run setup-mongodb-atlas.bat`);
  console.log(`   - Local: Run install-mongodb-local.bat`);
  console.log(`   - Docker: docker run -d -p 27017:27017 mongo:7.0`);
});
console.log('Starting server...');

try {
  console.log('Importing modules...');
  
  const express = require('express');
  const cors = require('cors');
  const helmet = require('helmet');
  const morgan = require('morgan');
  require('dotenv').config();
  
  console.log('Environment loaded, PORT:', process.env.PORT);
  
  const app = express();
  
  // Middleware
  app.use(helmet());
  app.use(cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true
  }));
  app.use(morgan('dev'));
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true }));
  
  // Health check route
  app.get('/health', (req, res) => {
    res.json({
      success: true,
      message: 'Server is running',
      timestamp: new Date().toISOString()
    });
  });
  
  // Simple test auth routes
  app.post('/api/auth/register', (req, res) => {
    console.log('Register request received:', req.body);
    res.json({
      success: true,
      message: 'Test registration endpoint working',
      data: {
        user: {
          id: '123',
          name: req.body.name,
          email: req.body.email
        },
        token: 'test-token'
      }
    });
  });
  
  app.post('/api/auth/login', (req, res) => {
    console.log('Login request received:', req.body);
    res.json({
      success: true,
      message: 'Test login endpoint working',
      data: {
        user: {
          id: '123',
          name: 'Test User',
          email: req.body.email
        },
        token: 'test-token'
      }
    });
  });
  
  const PORT = process.env.PORT || 5000;
  
  app.listen(PORT, () => {
    console.log(`✅ Test server running on port ${PORT}`);
    console.log(`Health check: http://localhost:${PORT}/health`);
  });
  
} catch (error) {
  console.error('Error starting server:', error);
}

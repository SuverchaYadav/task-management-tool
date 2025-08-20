import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';

import connectDB from './config/database.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';

import authRoutes from './routes/auth.js';
import taskRoutes from './routes/tasks.js';
import teamRoutes from './routes/teams.js';

// Load environment variables
dotenv.config();

// Connect to database
connectDB();

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true
  }
});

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

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/teams', teamRoutes);

// Socket.io connection handling
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // Join team rooms
  socket.on('join-team', (teamId) => {
    socket.join(`team-${teamId}`);
    console.log(`User ${socket.id} joined team ${teamId}`);
  });

  // Leave team rooms
  socket.on('leave-team', (teamId) => {
    socket.leave(`team-${teamId}`);
    console.log(`User ${socket.id} left team ${teamId}`);
  });

  // Handle task updates
  socket.on('task-updated', (data) => {
    if (data.teamId) {
      socket.to(`team-${data.teamId}`).emit('task-updated', data);
    }
  });

  // Handle new task creation
  socket.on('task-created', (data) => {
    if (data.teamId) {
      socket.to(`team-${data.teamId}`).emit('task-created', data);
    }
  });

  // Handle task deletion
  socket.on('task-deleted', (data) => {
    if (data.teamId) {
      socket.to(`team-${data.teamId}`).emit('task-deleted', data);
    }
  });

  // Handle new comments
  socket.on('comment-added', (data) => {
    if (data.teamId) {
      socket.to(`team-${data.teamId}`).emit('comment-added', data);
    }
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

// Make io available to routes
app.set('io', io);

// Error handling middleware
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
  console.log(`Health check available at: http://localhost:${PORT}/health`);
});

import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import morgan from 'morgan';

// Utility Loggers
import { logger } from './utils/logger.js';

// Import routers
import authRouter from './routes/auth.js';
import problemsRouter from './routes/problems.js';
import questionsRouter from './routes/questions.js';
import usersRouter from './routes/users.js';
import agentRouter from './routes/agent.js';
import chatRouter from './routes/chat.js';
import resumeRouter from './routes/resume.js';
import interviewRouter from './routes/interview.js';
import analyticsRouter from './routes/analytics.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI;

// Verify secure credential properties
if (!process.env.JWT_SECRET) {
  logger.warn('WARNING: JWT_SECRET environment variable is missing. Initializing standard developer fallback key.');
  process.env.JWT_SECRET = 'super_secure_placement_agent_secret_key_123';
}

// 1. Security HTTP Headers
app.use(helmet());

// 2. Request Logging via Morgan hooked to Winston
const morganMiddleware = morgan(
  ':method :url :status :res[content-length] - :response-time ms',
  {
    stream: {
      write: (message) => logger.http(message.trim())
    }
  }
);
app.use(morganMiddleware);

// 3. CORS Configurations
app.use(cors());
app.use(express.json());

// 4. Rate Limiting for APIs
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200, // Limit each IP to 200 requests per windowMs
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    status: 'error',
    message: 'Too many requests from this IP. Please try again after 15 minutes.'
  }
});
app.use('/api/', apiLimiter);

// MongoDB Connection
let dbStatus = "Disconnected";
if (MONGODB_URI) {
  mongoose.connect(MONGODB_URI)
    .then(() => {
      logger.info('Successfully connected to MongoDB.');
      dbStatus = "Connected";
    })
    .catch((err) => {
      logger.error(`MongoDB connection error: ${err.message}`);
      dbStatus = `Error: ${err.message}`;
    });
} else {
  logger.warn('MONGODB_URI is not defined in environment variables. Running without MongoDB.');
  dbStatus = "Not Configured (Missing URI)";
}

// Hello World / API Health Status Endpoint
app.get('/api/hello', (req, res) => {
  res.json({
    status: 'success',
    message: 'Hello World from the Placement Prep Agent Backend!',
    timestamp: new Date().toISOString(),
    database: dbStatus,
    environment: process.env.NODE_ENV || 'development'
  });
});

// Register routes
app.use('/api/auth', authRouter);
app.use('/api/problems', problemsRouter);
app.use('/api/questions', questionsRouter);
app.use('/api/users', usersRouter);
app.use('/api/agent', agentRouter);
app.use('/api/chat', chatRouter);
app.use('/api/resume', resumeRouter);
app.use('/api/interview', interviewRouter);
app.use('/api/analytics', analyticsRouter);

// Global Error Handler Middleware
app.use((err, req, res, next) => {
  logger.error(`Unhandled Exception: ${err.stack || err.message || err}`);
  
  const statusCode = err.statusCode || 500;
  return res.status(statusCode).json({
    status: 'error',
    message: err.message || 'Internal Server Error',
    error: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
});

// Start Server listening
app.listen(PORT, () => {
  logger.info(`Server is running on port ${PORT}`);
  logger.info(`Test health: http://localhost:${PORT}/api/hello`);
});

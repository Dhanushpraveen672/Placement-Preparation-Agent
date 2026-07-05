import express from 'express';
import { 
  startSession, 
  submitAnswer, 
  getHistory, 
  getReport 
} from '../controllers/interview.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// Start a new mock interview session
router.post('/start', authenticate, startSession);

// Submit answer to current question
router.post('/answer', authenticate, submitAnswer);

// List history logs for finished interviews
router.get('/history', authenticate, getHistory);

// Retrieve details for a completed session report
router.get('/report/:id', authenticate, getReport);

export default router;

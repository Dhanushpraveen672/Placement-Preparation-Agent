import express from 'express';
import { 
  sendMessage, 
  getHistory, 
  getThreadById,
  deleteHistory 
} from '../controllers/chat.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// Route to post a user message and receive AI response
router.post('/', authenticate, sendMessage);

// Route to list metadata for all candidate chat threads
router.get('/history', authenticate, getHistory);

// Route to load full messages for a specific thread
router.get('/history/:id', authenticate, getThreadById);

// Route to delete a chat thread
router.delete('/history/:id', authenticate, deleteHistory);

export default router;

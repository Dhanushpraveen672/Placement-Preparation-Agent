import express from 'express';
import { 
  getProfile, 
  updateProfile, 
  markProblemSolved, 
  getDashboardStats 
} from '../controllers/users.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// Retrieve profile details of current authenticated user
router.get('/profile', authenticate, getProfile);

// Update profile details of current authenticated user
router.put('/profile', authenticate, updateProfile);

// Mark a coding problem as solved in the user profile
router.post('/solve', authenticate, markProblemSolved);

// Get placement metrics and progress for dashboard
router.get('/dashboard', authenticate, getDashboardStats);

export default router;

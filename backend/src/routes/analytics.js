import express from 'express';
import { 
  getDashboard, 
  getRoadmap, 
  getSkills, 
  getProgress,
  getCompanyReadiness 
} from '../controllers/analytics.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// Retrieve overall dashboard analytics summary
router.get('/dashboard', authenticate, getDashboard);

// Retrieve personalized AI learning roadmap timeline
router.get('/roadmap', authenticate, getRoadmap);

// Retrieve detailed skill checklist and gaps priorities
router.get('/skills', authenticate, getSkills);

// Retrieve detailed DSA progress splits
router.get('/progress', authenticate, getProgress);

// Retrieve dream companies readiness audit lists
router.get('/company-readiness', authenticate, getCompanyReadiness);

export default router;

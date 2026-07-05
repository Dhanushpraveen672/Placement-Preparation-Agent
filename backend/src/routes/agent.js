import express from 'express';
import { getPrepPlan } from '../controllers/agent.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// Expose POST /plan to generate candidate placement schedules
router.post('/plan', authenticate, getPrepPlan);

export default router;

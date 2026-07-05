import express from 'express';
import { 
  getAllProblems, 
  getProblemById, 
  createProblem, 
  updateProblem, 
  deleteProblem,
  submitProblemSolution
} from '../controllers/problems.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { validate, problemSchema } from '../middleware/validate.js';

const router = express.Router();

// Get all problems (accessible to authenticated users)
router.get('/', authenticate, getAllProblems);

// Get a single problem by ID
router.get('/:id', authenticate, getProblemById);

// Submit code solution for evaluation
router.post('/:id/submit', authenticate, submitProblemSolution);

// Create a new problem (restricted to Admin)
router.post('/', authenticate, requireRole('Admin'), validate(problemSchema), createProblem);

// Update an existing problem (restricted to Admin)
router.put('/:id', authenticate, requireRole('Admin'), validate(problemSchema), updateProblem);

// Delete a problem (restricted to Admin)
router.delete('/:id', authenticate, requireRole('Admin'), deleteProblem);

export default router;

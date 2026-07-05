import express from 'express';
import {
  getAllQuestions,
  getQuestionById,
  createQuestion,
  updateQuestion,
  deleteQuestion
} from '../controllers/questions.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { validate, questionSchema } from '../middleware/validate.js';

const router = express.Router();

// Get all interview questions (accessible to authenticated users)
router.get('/', authenticate, getAllQuestions);

// Get a single interview question by ID
router.get('/:id', authenticate, getQuestionById);

// Create a new interview question (restricted to Admin)
router.post('/', authenticate, requireRole('Admin'), validate(questionSchema), createQuestion);

// Update an existing interview question (restricted to Admin)
router.put('/:id', authenticate, requireRole('Admin'), validate(questionSchema), updateQuestion);

// Delete an interview question (restricted to Admin)
router.delete('/:id', authenticate, requireRole('Admin'), deleteQuestion);

export default router;

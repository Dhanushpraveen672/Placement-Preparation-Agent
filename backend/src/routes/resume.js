import express from 'express';
import { upload, uploadAndReviewResume, getResumeHistory } from '../controllers/resume.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// Route to upload a resume file and generate AI review
router.post('/upload', authenticate, upload.single('resume'), uploadAndReviewResume);

// Route to get candidate resume review logs
router.get('/history', authenticate, getResumeHistory);

export default router;

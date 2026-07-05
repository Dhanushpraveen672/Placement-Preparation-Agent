import express from 'express';
import { register, login } from '../controllers/auth.js';
import { validate, registerSchema, loginSchema } from '../middleware/validate.js';

const router = express.Router();

// Route for User Registration (Student or Admin)
router.post('/register', validate(registerSchema), register);

// Route for User Login
router.post('/login', validate(loginSchema), login);

export default router;

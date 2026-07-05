import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// Helper to generate a JWT token
const generateToken = (id) => {
  return jwt.sign(
    { id },
    process.env.JWT_SECRET || 'super_secret_key_change_me_in_production',
    { expiresIn: '7d' } // Token valid for 7 days
  );
};

// Register a new user (Student or Admin)
export const register = async (req, res, next) => {
  try {
    const { name, email, password, role, target_role, target_companies, skill_level, weak_topics } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        status: 'error',
        message: 'A user with this email address already exists.'
      });
    }

    // Create new user (password is automatically hashed via Mongoose pre-save hook)
    const user = new User({
      name,
      email,
      password,
      role: role || 'Student',
      target_role: target_role || '',
      target_companies: target_companies || [],
      skill_level: skill_level || 'Beginner',
      weak_topics: weak_topics || [],
      solved_problems: []
    });

    await user.save();

    // Generate JWT token
    const token = generateToken(user._id);

    // Return user info and token
    return res.status(201).json({
      status: 'success',
      message: 'User registered successfully.',
      data: {
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          target_role: user.target_role,
          target_companies: user.target_companies,
          skill_level: user.skill_level,
          weak_topics: user.weak_topics,
          solved_problems: user.solved_problems
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

// Log in an existing user
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Find user by email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({
        status: 'error',
        message: 'Invalid email or password.'
      });
    }

    // Verify password using model method
    const isPasswordCorrect = await user.comparePassword(password);
    if (!isPasswordCorrect) {
      return res.status(401).json({
        status: 'error',
        message: 'Invalid email or password.'
      });
    }

    // Generate JWT token
    const token = generateToken(user._id);

    return res.status(200).json({
      status: 'success',
      message: 'Login successful.',
      data: {
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          target_role: user.target_role,
          target_companies: user.target_companies,
          skill_level: user.skill_level,
          weak_topics: user.weak_topics,
          solved_problems: user.solved_problems
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

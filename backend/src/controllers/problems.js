import Problem from '../models/Problem.js';
import User from '../models/User.js';
import { evaluateCode } from '../services/problemsService.js';

// Get all coding problems (supports optional filtering by topic or difficulty)
export const getAllProblems = async (req, res, next) => {
  try {
    const { topic, difficulty } = req.query;
    const filter = {};

    if (topic) filter.topic = topic;
    if (difficulty) filter.difficulty = difficulty;

    const problems = await Problem.find(filter);
    
    return res.status(200).json({
      status: 'success',
      results: problems.length,
      data: { problems }
    });
  } catch (error) {
    next(error);
  }
};

// Get a single problem by its string ID (e.g. 'two-sum')
export const getProblemById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const problem = await Problem.findOne({ id });

    if (!problem) {
      return res.status(404).json({
        status: 'error',
        message: `Coding problem with ID '${id}' not found.`
      });
    }

    return res.status(200).json({
      status: 'success',
      data: { problem }
    });
  } catch (error) {
    next(error);
  }
};

// Create a new coding problem (Admin only)
export const createProblem = async (req, res, next) => {
  try {
    const { id, title, difficulty, topic, company_tags, link, description } = req.body;

    // Check if problem already exists
    const existingProblem = await Problem.findOne({ id });
    if (existingProblem) {
      return res.status(400).json({
        status: 'error',
        message: `A coding problem with ID '${id}' already exists.`
      });
    }

    const problem = new Problem({
      id,
      title,
      difficulty,
      topic,
      company_tags: company_tags || [],
      link: link || '',
      description
    });

    await problem.save();

    return res.status(201).json({
      status: 'success',
      message: 'Coding problem created successfully.',
      data: { problem }
    });
  } catch (error) {
    next(error);
  }
};

// Update an existing coding problem (Admin only)
export const updateProblem = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const problem = await Problem.findOneAndUpdate(
      { id },
      updates,
      { new: true, runValidators: true }
    );

    if (!problem) {
      return res.status(404).json({
        status: 'error',
        message: `Coding problem with ID '${id}' not found.`
      });
    }

    return res.status(200).json({
      status: 'success',
      message: 'Coding problem updated successfully.',
      data: { problem }
    });
  } catch (error) {
    next(error);
  }
};

// Delete a coding problem (Admin only)
export const deleteProblem = async (req, res, next) => {
  try {
    const { id } = req.params;
    const problem = await Problem.findOneAndDelete({ id });

    if (!problem) {
      return res.status(404).json({
        status: 'error',
        message: `Coding problem with ID '${id}' not found.`
      });
    }

    return res.status(200).json({
      status: 'success',
      message: `Coding problem '${problem.title}' deleted successfully.`
    });
  } catch (error) {
    next(error);
  }
};

// Submit solution code for evaluation
export const submitProblemSolution = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { code, language } = req.body;

    if (!code || !code.trim()) {
      return res.status(400).json({
        status: 'error',
        message: 'Solution code is required.'
      });
    }

    const problem = await Problem.findOne({ id });
    if (!problem) {
      return res.status(404).json({
        status: 'error',
        message: `Problem with ID '${id}' not found.`
      });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'User profile not found.'
      });
    }

    // Call Code Auditor Service
    const evaluation = await evaluateCode({
      problemId: problem.id,
      problemTitle: problem.title,
      description: problem.description,
      code,
      language: language || 'javascript'
    });

    // If Accepted, save problem ID to user's solved problems
    if (evaluation.status === 'Accepted') {
      if (!user.solved_problems.includes(problem.id)) {
        user.solved_problems.push(problem.id);
        await user.save();
      }
    }

    return res.status(200).json({
      status: 'success',
      message: 'Code evaluated successfully.',
      data: { evaluation }
    });

  } catch (error) {
    next(error);
  }
};

import User from '../models/User.js';
import Problem from '../models/Problem.js';

// Get current user's profile details
export const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'User profile not found.'
      });
    }

    return res.status(200).json({
      status: 'success',
      data: { user }
    });
  } catch (error) {
    next(error);
  }
};

// Update current user's profile details
export const updateProfile = async (req, res, next) => {
  try {
    const { name, target_role, target_companies, skill_level, weak_topics } = req.body;
    const updateFields = {};

    if (name) updateFields.name = name;
    if (target_role !== undefined) updateFields.target_role = target_role;
    if (target_companies !== undefined) updateFields.target_companies = target_companies;
    if (skill_level) updateFields.skill_level = skill_level;
    if (weak_topics !== undefined) updateFields.weak_topics = weak_topics;

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $set: updateFields },
      { new: true, runValidators: true }
    ).select('-password');

    return res.status(200).json({
      status: 'success',
      message: 'User profile updated successfully.',
      data: { user }
    });
  } catch (error) {
    next(error);
  }
};

// Add a problem to the user's solved list
export const markProblemSolved = async (req, res, next) => {
  try {
    const { problemId } = req.body;

    if (!problemId) {
      return res.status(400).json({
        status: 'error',
        message: 'problemId is required in request body.'
      });
    }

    // Verify if the problem exists in the system database
    const problemExists = await Problem.findOne({ id: problemId });
    if (!problemExists) {
      return res.status(404).json({
        status: 'error',
        message: `Coding problem with ID '${problemId}' does not exist.`
      });
    }

    // Append to solved_problems if not already solved
    const user = await User.findById(req.user.id);
    if (user.solved_problems.includes(problemId)) {
      return res.status(200).json({
        status: 'success',
        message: 'Problem is already marked as solved.',
        data: { solved_problems: user.solved_problems }
      });
    }

    user.solved_problems.push(problemId);
    await user.save();

    return res.status(200).json({
      status: 'success',
      message: 'Problem marked as solved successfully.',
      data: {
        solved_problems: user.solved_problems
      }
    });
  } catch (error) {
    next(error);
  }
};

// Retrieve dashboard statistics for progress metrics
export const getDashboardStats = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found.'
      });
    }

    // Calculate solved problems breakdown
    const solvedIds = user.solved_problems;
    const solvedProblemsDetails = await Problem.find({ id: { $in: solvedIds } });
    
    const totalProblemsInSystem = await Problem.countDocuments({});

    const breakdown = {
      Easy: 0,
      Medium: 0,
      Hard: 0
    };

    solvedProblemsDetails.forEach((prob) => {
      if (breakdown[prob.difficulty] !== undefined) {
        breakdown[prob.difficulty]++;
      }
    });

    const totalSolved = solvedIds.length;
    const solveRatio = totalProblemsInSystem > 0 
      ? Math.round((totalSolved / totalProblemsInSystem) * 100) 
      : 0;

    // Simple heuristic for readiness index:
    // Easy counts 1pt, Medium counts 2.5pts, Hard counts 5pts. Perfect score of 50 solved yields 100%
    const score = (breakdown.Easy * 1) + (breakdown.Medium * 2.5) + (breakdown.Hard * 5);
    const readinessScore = Math.min(Math.round((score / 100) * 100), 100);

    return res.status(200).json({
      status: 'success',
      data: {
        metrics: {
          totalSolved,
          totalSystemProblems: totalProblemsInSystem,
          completionPercentage: solveRatio,
          readinessPercentage: readinessScore || 0,
          difficultyBreakdown: breakdown
        },
        profile: {
          name: user.name,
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

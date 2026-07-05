import { generatePrepPlan } from '../../../agent/planner.js';
import User from '../models/User.js';

// Controller to trigger AI Preparation Plan generation
export const getPrepPlan = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'User profile not found.'
      });
    }

    // Call the Agent Planner directly importing from the sibling folder
    const plan = await generatePrepPlan({
      userId: user._id.toString(),
      targetRole: user.target_role,
      skillLevel: user.skill_level,
      weakTopics: user.weak_topics,
      solvedProblems: user.solved_problems,
      interviewPerformance: 'Active dashboard solver'
    });

    return res.status(200).json({
      status: 'success',
      message: 'AI preparation plan generated successfully.',
      data: { plan }
    });
  } catch (error) {
    console.error('Error generating AI prep plan:', error);
    next(error);
  }
};

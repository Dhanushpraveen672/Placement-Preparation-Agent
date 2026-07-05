import mongoose from 'mongoose';
import Problem from '../backend/src/models/Problem.js';
import InterviewQuestion from '../backend/src/models/InterviewQuestion.js';
import User from '../backend/src/models/User.js';

// Tool 1: Get coding problems by topic and difficulty
export async function get_problems_by_topic(topic, difficulty) {
  try {
    const filter = {};
    if (topic && topic !== 'All') {
      filter.topic = new RegExp(topic, 'i');
    }
    if (difficulty && difficulty !== 'All') {
      filter.difficulty = difficulty;
    }
    
    const problems = await Problem.find(filter).lean();
    return problems.map((p) => ({
      id: p.id,
      title: p.title,
      difficulty: p.difficulty,
      topic: p.topic,
      company_tags: p.company_tags,
      description: p.description
    }));
  } catch (error) {
    console.error('Error in get_problems_by_topic tool:', error);
    return [];
  }
}

// Tool 2: Get interview questions by category and target role
export async function get_interview_questions(category, role) {
  try {
    const filter = {};
    if (category && category !== 'All') {
      filter.category = category;
    }
    if (role) {
      filter.role = new RegExp(role, 'i');
    }

    const questions = await InterviewQuestion.find(filter).lean();
    return questions.map((q) => ({
      id: q.id,
      question: q.question,
      category: q.category,
      role: q.role,
      difficulty: q.difficulty
    }));
  } catch (error) {
    console.error('Error in get_interview_questions tool:', error);
    return [];
  }
}

// Tool 3: Get user metadata profile and prep history
export async function get_user_history(userId) {
  try {
    // Search by MongoDB _id first, then fallback to custom id string
    let user = await User.findById(userId).lean();
    if (!user) {
      user = await User.findOne({ id: userId }).lean();
    }
    
    if (!user) {
      return { error: `User with id ${userId} not found.` };
    }

    return {
      name: user.name,
      email: user.email,
      role: user.role,
      target_role: user.target_role,
      target_companies: user.target_companies,
      skill_level: user.skill_level,
      weak_topics: user.weak_topics,
      solved_problems: user.solved_problems
    };
  } catch (error) {
    console.error('Error in get_user_history tool:', error);
    return { error: error.message };
  }
}

// Map tool definitions to Claude SDK Tool format
export const toolDefinitions = [
  {
    name: 'get_problems_by_topic',
    description: 'Fetch coding problems from the database matching a specific topic (e.g. Arrays, Trees, Graphs, Strings, Dynamic Programming) and difficulty (Easy, Medium, Hard).',
    input_schema: {
      type: 'object',
      properties: {
        topic: {
          type: 'string',
          description: 'The coding topic, like "Arrays" or "Trees". Use "All" to fetch all topics.'
        },
        difficulty: {
          type: 'string',
          description: 'The target difficulty ("Easy", "Medium", "Hard"). Use "All" to bypass difficulty filter.'
        }
      },
      required: ['topic', 'difficulty']
    }
  },
  {
    name: 'get_interview_questions',
    description: 'Fetch interview questions from the database matching a category (Behavioral, Technical, System Design) and target job role.',
    input_schema: {
      type: 'object',
      properties: {
        category: {
          type: 'string',
          description: 'The interview category ("Behavioral", "Technical", "System Design"). Use "All" to fetch all categories.'
        },
        role: {
          type: 'string',
          description: 'The job role target, e.g. "Software Engineer".'
        }
      },
      required: ['category', 'role']
    }
  },
  {
    name: 'get_user_history',
    description: 'Fetch the profile, targets, weak topics, and solved problems log for a user.',
    input_schema: {
      type: 'object',
      properties: {
        userId: {
          type: 'string',
          description: 'The unique identifier of the user.'
        }
      },
      required: ['userId']
    }
  }
];

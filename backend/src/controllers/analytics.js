import Analytics from '../models/Analytics.js';
import User from '../models/User.js';
import Resume from '../models/Resume.js';
import InterviewSession from '../models/InterviewSession.js';
import Problem from '../models/Problem.js';
import { generateRoadmapPlan, generateSkillAnalysis } from '../services/analyticsService.js';

// Calculate and fetch dashboard analytics metrics
export const getDashboard = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ status: 'error', message: 'User profile not found.' });
    }

    // 1. Gather coding stats
    const totalProblemsCount = await Problem.countDocuments();
    const solvedCount = user.solved_problems.length;
    
    // 2. Gather latest resume score
    const latestResume = await Resume.findOne({ userId: req.user.id }).sort({ createdAt: -1 });
    const resumeScore = latestResume ? latestResume.analysis.atsScore : 0;

    // 3. Gather completed interview averages
    const completedInterviews = await InterviewSession.find({ userId: req.user.id, status: 'completed' });
    const hasInterviews = completedInterviews.length > 0;
    
    let avgInterviewScore = 0;
    if (hasInterviews) {
      const sum = completedInterviews.reduce((s, c) => s + c.overallPerformance.averageOverall, 0);
      avgInterviewScore = Math.round(sum / completedInterviews.length);
    }

    // 4. Compute Placement Probability Score (0-100)
    let probability = 20; // base probability
    if (resumeScore > 0) probability += (resumeScore * 0.35); // Max +35
    probability += Math.min(solvedCount * 1.5, 20); // Max +20 (at 14 solved problems)
    if (avgInterviewScore > 0) probability += (avgInterviewScore * 0.25); // Max +25
    
    // Additional points for skill level
    if (user.skill_level === 'Intermediate') probability += 10;
    if (user.skill_level === 'Advanced') probability += 20;

    const finalProbability = Math.min(Math.round(probability), 100);

    // 5. Update and calculate Achievement Badges & streaks
    let analyticsRecord = await Analytics.findOne({ userId: req.user.id });
    if (!analyticsRecord) {
      analyticsRecord = new Analytics({
        userId: req.user.id,
        placementProbability: finalProbability,
        achievementBadges: ['Candidate Onboarded'],
        learningStreak: 3, // mock starting streak
        weeklyActivity: [2, 1, 4, 3, 0, 5, 2] // mock activity
      });
    }

    // Compute badges dynamically
    const badges = ['Candidate Onboarded'];
    if (solvedCount >= 1) badges.push('Syllabus Initiated');
    if (solvedCount >= 8) badges.push('Algorithm Practitioner');
    if (resumeScore >= 80) badges.push('Resume ATS Checked');
    if (hasInterviews) badges.push('Mock Screening Clearance');
    if (avgInterviewScore >= 80) badges.push('Star Communicator');
    if (finalProbability >= 80) badges.push('Placement Ready Elite');

    analyticsRecord.achievementBadges = badges;
    analyticsRecord.placementProbability = finalProbability;

    // Compile dynamic company readiness factors
    const defaultCompanies = user.target_companies.length > 0 
      ? user.target_companies 
      : ['Google', 'Meta', 'Amazon'];
    
    const companyReadiness = defaultCompanies.map(company => {
      // Harder companies apply a discount factor to candidate's probability
      let factor = 1.0;
      const lower = company.toLowerCase();
      if (lower.includes('google') || lower.includes('netflix')) factor = 0.75;
      else if (lower.includes('meta') || lower.includes('apple') || lower.includes('uber')) factor = 0.82;
      else if (lower.includes('amazon') || lower.includes('microsoft')) factor = 0.88;

      const score = Math.min(Math.round(finalProbability * factor), 100);
      let status = 'Critical Gaps';
      if (score >= 80) status = 'Ready';
      else if (score >= 55) status = 'In Progress';

      return { companyName: company, score, status };
    });

    analyticsRecord.companyReadiness = companyReadiness;
    await analyticsRecord.save();

    return res.status(200).json({
      status: 'success',
      data: {
        probability: finalProbability,
        streak: analyticsRecord.learningStreak,
        badges: analyticsRecord.achievementBadges,
        weeklyActivity: analyticsRecord.weeklyActivity,
        metrics: {
          solvedCount,
          totalProblemsCount,
          resumeScore,
          avgInterviewScore,
          totalInterviewsCount: completedInterviews.length
        }
      }
    });

  } catch (error) {
    next(error);
  }
};

// Expose AI Career Roadmap Timeline
export const getRoadmap = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ status: 'error', message: 'User profile not found.' });
    }

    const targetRole = user.target_role || 'Software Engineer';
    const skillLevel = user.skill_level || 'Beginner';
    const weakTopics = user.weak_topics || [];

    const roadmap = await generateRoadmapPlan({ targetRole, skillLevel, weakTopics });

    return res.status(200).json({
      status: 'success',
      data: { roadmap }
    });
  } catch (error) {
    next(error);
  }
};

// Expose Skill Gap Analysis
export const getSkills = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ status: 'error', message: 'User profile not found.' });
    }

    const weakTopics = user.weak_topics || [];
    const targetCompanies = user.target_companies || [];

    const analysis = await generateSkillAnalysis({ weakTopics, targetCompanies });

    return res.status(200).json({
      status: 'success',
      data: { analysis }
    });
  } catch (error) {
    next(error);
  }
};

// Expose detailed progress splits
export const getProgress = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    const problems = await Problem.find().lean();
    
    // Counts solved by difficulty
    const solvedIds = user?.solved_problems || [];
    const solvedProblems = problems.filter(p => solvedIds.includes(p.id));

    const breakdown = { Easy: 0, Medium: 0, Hard: 0 };
    solvedProblems.forEach(p => {
      if (breakdown[p.difficulty] !== undefined) {
        breakdown[p.difficulty]++;
      }
    });

    const systemCounts = { Easy: 0, Medium: 0, Hard: 0 };
    problems.forEach(p => {
      if (systemCounts[p.difficulty] !== undefined) {
        systemCounts[p.difficulty]++;
      }
    });

    const interviews = await InterviewSession.find({ userId: req.user.id, status: 'completed' })
      .select('type overallPerformance createdAt')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      status: 'success',
      data: {
        codingProgress: {
          solved: solvedIds.length,
          total: problems.length,
          breakdown,
          systemCounts
        },
        interviews
      }
    });
  } catch (error) {
    next(error);
  }
};

// Expose target company readiness grades
export const getCompanyReadiness = async (req, res, next) => {
  try {
    const record = await Analytics.findOne({ userId: req.user.id });
    const companyReadiness = record ? record.companyReadiness : [];

    return res.status(200).json({
      status: 'success',
      data: { companyReadiness }
    });
  } catch (error) {
    next(error);
  }
};

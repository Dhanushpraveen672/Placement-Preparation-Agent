import InterviewSession from '../models/InterviewSession.js';
import User from '../models/User.js';
import { generateNextQuestion, evaluateAnswer } from '../services/interviewService.js';

// Start a new mock interview session
export const startSession = async (req, res, next) => {
  try {
    const { type } = req.body;
    const allowedTypes = ['HR', 'Technical', 'Behavioral', 'System Design'];

    if (!type || !allowedTypes.includes(type)) {
      return res.status(400).json({
        status: 'error',
        message: `Invalid interview type. Allowed types are: ${allowedTypes.join(', ')}`
      });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'Candidate profile not found.'
      });
    }

    const targetRole = user.target_role || 'Software Engineer';
    const skillLevel = user.skill_level || 'Beginner';
    const weakTopics = user.weak_topics || [];

    // Generate first question
    const firstQuestion = await generateNextQuestion({
      type,
      targetRole,
      skillLevel,
      weakTopics,
      history: []
    });

    // Create session document
    const session = new InterviewSession({
      userId: req.user.id,
      type,
      targetRole,
      skillLevel,
      status: 'active',
      questions: [
        {
          questionText: firstQuestion,
          userAnswer: '',
          evaluation: null
        }
      ],
      currentQuestionIndex: 0,
      totalQuestions: 3 // 3 rounds for a quick session
    });

    await session.save();

    return res.status(201).json({
      status: 'success',
      message: 'Interview session started successfully.',
      data: {
        sessionId: session._id,
        type: session.type,
        currentQuestionIndex: session.currentQuestionIndex,
        totalQuestions: session.totalQuestions,
        questionText: firstQuestion
      }
    });

  } catch (error) {
    next(error);
  }
};

// Submit an answer to the current question
export const submitAnswer = async (req, res, next) => {
  try {
    const { sessionId, answer } = req.body;

    if (!sessionId || !answer || !answer.trim()) {
      return res.status(400).json({
        status: 'error',
        message: 'Session ID and answer text are required.'
      });
    }

    const session = await InterviewSession.findOne({ _id: sessionId, userId: req.user.id });
    if (!session) {
      return res.status(404).json({
        status: 'error',
        message: 'Active interview session not found.'
      });
    }

    if (session.status === 'completed') {
      return res.status(400).json({
        status: 'error',
        message: 'This interview session has already been completed.'
      });
    }

    const user = await User.findById(req.user.id);
    const weakTopics = user?.weak_topics || [];

    const currentIdx = session.currentQuestionIndex;
    const currentQ = session.questions[currentIdx];

    // 1. Save user's answer
    currentQ.userAnswer = answer;

    // 2. Evaluate answer
    const evaluation = await evaluateAnswer({
      type: session.type,
      questionText: currentQ.questionText,
      userAnswer: answer
    });

    currentQ.evaluation = evaluation;

    // 3. Increment Index
    const nextIdx = currentIdx + 1;
    session.currentQuestionIndex = nextIdx;

    // 4. Check if final question is answered
    if (nextIdx >= session.totalQuestions) {
      // Complete Interview
      session.status = 'completed';

      // Compute averages
      const evals = session.questions.map(q => q.evaluation);
      const avgAccuracy = Math.round(evals.reduce((sum, e) => sum + e.technicalAccuracy, 0) / evals.length);
      const avgCommunication = Math.round(evals.reduce((sum, e) => sum + e.communication, 0) / evals.length);
      const avgConfidence = Math.round(evals.reduce((sum, e) => sum + e.confidence, 0) / evals.length);
      const avgProblemSolving = Math.round(evals.reduce((sum, e) => sum + e.problemSolving, 0) / evals.length);
      const avgOverall = Math.round(evals.reduce((sum, e) => sum + e.overall, 0) / evals.length);

      // Simple summary feedback compiler
      let summaryFeedback = '';
      if (avgOverall >= 85) {
        summaryFeedback = `Excellent performance! You demonstrate a solid grasp of key algorithmic trade-offs and display strong, structured communication. Keep refining your scaling metrics to secure top placement slots.`;
      } else if (avgOverall >= 65) {
        summaryFeedback = `Solid preparation. You communicate logical solutions clearly. Concentrate on addressing technical accuracy gaps in your weak topics to improve your technical screening percentages.`;
      } else {
        summaryFeedback = `Needs practice. Focus on formulating answers using the STAR method, and practice explaining your logic in more detail. Expand your technical vocabulary and read up on system design basics.`;
      }

      session.overallPerformance = {
        averageTechnicalAccuracy: avgAccuracy,
        averageCommunication: avgCommunication,
        averageConfidence: avgConfidence,
        averageProblemSolving: avgProblemSolving,
        averageOverall: avgOverall,
        summaryFeedback
      };

      await session.save();

      // Proactively update user's profile statistics with average performance score
      if (user) {
        // Simple progress indicator trigger
        user.skill_level = avgOverall >= 85 ? 'Advanced' : avgOverall >= 65 ? 'Intermediate' : 'Beginner';
        await user.save();
      }

      return res.status(200).json({
        status: 'success',
        message: 'Mock interview completed successfully.',
        data: {
          completed: true,
          session
        }
      });

    } else {
      // Generate Next Question
      const nextQuestionText = await generateNextQuestion({
        type: session.type,
        targetRole: session.targetRole,
        skillLevel: session.skillLevel,
        weakTopics,
        history: session.questions
      });

      // Push next question node
      session.questions.push({
        questionText: nextQuestionText,
        userAnswer: '',
        evaluation: null
      });

      await session.save();

      return res.status(200).json({
        status: 'success',
        message: 'Answer processed. Next question generated.',
        data: {
          completed: false,
          currentQuestionIndex: session.currentQuestionIndex,
          totalQuestions: session.totalQuestions,
          questionText: nextQuestionText
        }
      });
    }

  } catch (error) {
    next(error);
  }
};

// Get completed interview history logs
export const getHistory = async (req, res, next) => {
  try {
    const sessions = await InterviewSession.find({ userId: req.user.id, status: 'completed' })
      .select('type targetRole overallPerformance createdAt')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      status: 'success',
      results: sessions.length,
      data: { sessions }
    });
  } catch (error) {
    next(error);
  }
};

// Retrieve details for a specific interview report
export const getReport = async (req, res, next) => {
  try {
    const { id } = req.params;
    const session = await InterviewSession.findOne({ _id: id, userId: req.user.id });

    if (!session) {
      return res.status(404).json({
        status: 'error',
        message: 'Interview report not found.'
      });
    }

    return res.status(200).json({
      status: 'success',
      data: { session }
    });
  } catch (error) {
    next(error);
  }
};

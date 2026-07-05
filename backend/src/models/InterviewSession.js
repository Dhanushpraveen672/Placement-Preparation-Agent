import mongoose from 'mongoose';

const questionEvaluationSchema = new mongoose.Schema({
  technicalAccuracy: { type: Number, default: 0 },
  communication: { type: Number, default: 0 },
  confidence: { type: Number, default: 0 },
  problemSolving: { type: Number, default: 0 },
  overall: { type: Number, default: 0 },
  feedback: { type: String, default: '' }
}, { _id: false });

const interviewQuestionSchema = new mongoose.Schema({
  questionText: { type: String, required: true },
  userAnswer: { type: String, default: '' },
  evaluation: { type: questionEvaluationSchema, default: null }
}, { _id: false });

const overallPerformanceSchema = new mongoose.Schema({
  averageTechnicalAccuracy: { type: Number, default: 0 },
  averageCommunication: { type: Number, default: 0 },
  averageConfidence: { type: Number, default: 0 },
  averageProblemSolving: { type: Number, default: 0 },
  averageOverall: { type: Number, default: 0 },
  summaryFeedback: { type: String, default: '' }
}, { _id: false });

const interviewSessionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  type: {
    type: String,
    required: true,
    enum: ['HR', 'Technical', 'Behavioral', 'System Design']
  },
  targetRole: { type: String, required: true },
  skillLevel: { type: String, required: true },
  status: {
    type: String,
    required: true,
    enum: ['active', 'completed'],
    default: 'active',
    index: true
  },
  questions: [interviewQuestionSchema],
  currentQuestionIndex: { type: Number, default: 0 },
  totalQuestions: { type: Number, default: 3 }, // 3-question quick mock interview
  overallPerformance: { type: overallPerformanceSchema, default: null }
}, {
  timestamps: true
});

const InterviewSession = mongoose.model('InterviewSession', interviewSessionSchema);
export default InterviewSession;

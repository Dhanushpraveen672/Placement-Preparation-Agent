import mongoose from 'mongoose';

const companyReadinessSchema = new mongoose.Schema({
  companyName: { type: String, required: true },
  score: { type: Number, required: true, min: 0, max: 100 },
  status: { type: String, required: true, enum: ['Ready', 'In Progress', 'Critical Gaps'] }
}, { _id: false });

const analyticsSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  placementProbability: {
    type: Number,
    required: true,
    min: 0,
    max: 100,
    default: 30
  },
  achievementBadges: {
    type: [String],
    default: ['Candidate Booted']
  },
  learningStreak: {
    type: Number,
    default: 1
  },
  weeklyActivity: {
    type: [Number],
    default: [0, 0, 0, 0, 0, 0, 0] // Sunday-Saturday activity counts
  },
  companyReadiness: [companyReadinessSchema]
}, {
  timestamps: true
});

const Analytics = mongoose.model('Analytics', analyticsSchema);
export default Analytics;

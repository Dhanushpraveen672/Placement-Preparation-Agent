import mongoose from 'mongoose';

const resumeAnalysisSchema = new mongoose.Schema({
  atsScore: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },
  strengths: {
    type: [String],
    default: []
  },
  weaknesses: {
    type: [String],
    default: []
  },
  missingSkills: {
    type: [String],
    default: []
  },
  grammarSuggestions: {
    type: [String],
    default: []
  },
  formatSuggestions: {
    type: [String],
    default: []
  },
  projectSuggestions: {
    type: [String],
    default: []
  },
  improvedSummary: {
    type: String,
    default: ''
  },
  recommendedSkills: {
    type: [String],
    default: []
  }
}, { _id: false });

const resumeSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  fileName: {
    type: String,
    required: true
  },
  filePath: {
    type: String,
    required: true
  },
  text: {
    type: String,
    default: ''
  },
  analysis: {
    type: resumeAnalysisSchema,
    required: true
  }
}, {
  timestamps: true
});

const Resume = mongoose.model('Resume', resumeSchema);
export default Resume;

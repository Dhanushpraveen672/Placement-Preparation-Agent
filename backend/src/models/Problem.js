import mongoose from 'mongoose';

const problemSchema = new mongoose.Schema({
  id: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  difficulty: {
    type: String,
    required: true,
    enum: ['Easy', 'Medium', 'Hard'],
    index: true
  },
  topic: {
    type: String,
    required: true,
    trim: true,
    index: true
  },
  company_tags: {
    type: [String],
    default: []
  },
  link: {
    type: String,
    default: ''
  },
  description: {
    type: String,
    required: true,
    trim: true
  }
}, {
  timestamps: true
});

const Problem = mongoose.model('Problem', problemSchema);
export default Problem;

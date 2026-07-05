import InterviewQuestion from '../models/InterviewQuestion.js';

// Get all interview questions (supports optional filtering by category, role, or difficulty)
export const getAllQuestions = async (req, res, next) => {
  try {
    const { category, role, difficulty } = req.query;
    const filter = {};

    if (category) filter.category = category;
    if (role) filter.role = new RegExp(role, 'i'); // Case-insensitive partial match
    if (difficulty) filter.difficulty = difficulty;

    const questions = await InterviewQuestion.find(filter);

    return res.status(200).json({
      status: 'success',
      results: questions.length,
      data: { questions }
    });
  } catch (error) {
    next(error);
  }
};

// Get a single interview question by its string ID
export const getQuestionById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const question = await InterviewQuestion.findOne({ id });

    if (!question) {
      return res.status(404).json({
        status: 'error',
        message: `Interview question with ID '${id}' not found.`
      });
    }

    return res.status(200).json({
      status: 'success',
      data: { question }
    });
  } catch (error) {
    next(error);
  }
};

// Create a new interview question (Admin only)
export const createQuestion = async (req, res, next) => {
  try {
    const { id, question, category, role, difficulty } = req.body;

    // Check if question already exists
    const existingQuestion = await InterviewQuestion.findOne({ id });
    if (existingQuestion) {
      return res.status(400).json({
        status: 'error',
        message: `An interview question with ID '${id}' already exists.`
      });
    }

    const newQuestion = new InterviewQuestion({
      id,
      question,
      category,
      role,
      difficulty
    });

    await newQuestion.save();

    return res.status(201).json({
      status: 'success',
      message: 'Interview question created successfully.',
      data: { question: newQuestion }
    });
  } catch (error) {
    next(error);
  }
};

// Update an existing interview question (Admin only)
export const updateQuestion = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const question = await InterviewQuestion.findOneAndUpdate(
      { id },
      updates,
      { new: true, runValidators: true }
    );

    if (!question) {
      return res.status(404).json({
        status: 'error',
        message: `Interview question with ID '${id}' not found.`
      });
    }

    return res.status(200).json({
      status: 'success',
      message: 'Interview question updated successfully.',
      data: { question }
    });
  } catch (error) {
    next(error);
  }
};

// Delete an interview question (Admin only)
export const deleteQuestion = async (req, res, next) => {
  try {
    const { id } = req.params;
    const question = await InterviewQuestion.findOneAndDelete({ id });

    if (!question) {
      return res.status(404).json({
        status: 'error',
        message: `Interview question with ID '${id}' not found.`
      });
    }

    return res.status(200).json({
      status: 'success',
      message: `Interview question '${question.id}' deleted successfully.`
    });
  } catch (error) {
    next(error);
  }
};

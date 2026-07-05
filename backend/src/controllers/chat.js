import ChatHistory from '../models/ChatHistory.js';
import User from '../models/User.js';
import { askAI } from '../services/chatService.js';

// Send a message and get an AI response
export const sendMessage = async (req, res, next) => {
  try {
    const { message, threadId, mode } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({
        status: 'error',
        message: 'Message content is required.'
      });
    }

    let thread = null;

    if (threadId) {
      // Find existing chat thread for current user
      thread = await ChatHistory.findOne({ _id: threadId, userId: req.user.id });
      if (!thread) {
        return res.status(404).json({
          status: 'error',
          message: 'Chat thread not found.'
        });
      }
    } else {
      // Create new chat thread
      const title = message.length > 35 ? `${message.substring(0, 35)}...` : message;
      thread = new ChatHistory({
        userId: req.user.id,
        title,
        messages: []
      });
    }

    // Append user message
    thread.messages.push({
      role: 'user',
      content: message
    });

    // Fetch full user profile to pass to AI service
    const userProfile = await User.findById(req.user.id);

    // Call AI service with full thread history to maintain context
    const aiResponse = await askAI(thread.messages, userProfile, mode);

    // Append assistant response
    thread.messages.push({
      role: 'assistant',
      content: aiResponse
    });

    // Save history to MongoDB
    await thread.save();

    return res.status(200).json({
      status: 'success',
      data: {
        threadId: thread._id,
        title: thread.title,
        userMessage: thread.messages[thread.messages.length - 2],
        aiMessage: thread.messages[thread.messages.length - 1],
        messages: thread.messages // Return full messages list
      }
    });
  } catch (error) {
    next(error);
  }
};

// Retrieve all chat history threads for the logged-in candidate
export const getHistory = async (req, res, next) => {
  try {
    const threads = await ChatHistory.find({ userId: req.user.id })
      .select('title createdAt updatedAt') // Only fetch metadata for sidebar
      .sort({ updatedAt: -1 });

    return res.status(200).json({
      status: 'success',
      results: threads.length,
      data: { threads }
    });
  } catch (error) {
    next(error);
  }
};

// Fetch full details of a specific thread (for loading history in UI)
export const getThreadById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const thread = await ChatHistory.findOne({ _id: id, userId: req.user.id });

    if (!thread) {
      return res.status(404).json({
        status: 'error',
        message: 'Chat thread not found.'
      });
    }

    return res.status(200).json({
      status: 'success',
      data: { thread }
    });
  } catch (error) {
    next(error);
  }
};

// Delete a conversation thread
export const deleteHistory = async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await ChatHistory.findOneAndDelete({ _id: id, userId: req.user.id });

    if (!result) {
      return res.status(404).json({
        status: 'error',
        message: 'Chat thread not found.'
      });
    }

    return res.status(200).json({
      status: 'success',
      message: 'Chat thread deleted successfully.'
    });
  } catch (error) {
    next(error);
  }
};

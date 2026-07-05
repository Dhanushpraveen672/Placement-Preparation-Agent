import multer from 'multer';
import path from 'path';
import fs from 'fs';
import Resume from '../models/Resume.js';
import User from '../models/User.js';
import { extractTextFromFile } from '../services/parserService.js';
import { analyzeResume } from '../services/resumeService.js';

// Multer Storage Configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/resumes/');
  },
  filename: (req, file, cb) => {
    // Save with unique name to prevent collision
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

// Multer filter to allow only PDF and DOCX
const fileFilter = (req, file, cb) => {
  const allowedExtensions = ['.pdf', '.docx'];
  const allowedMimeTypes = [
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ];

  const ext = path.extname(file.originalname).toLowerCase();
  const mime = file.mimetype;

  if (allowedExtensions.includes(ext) || allowedMimeTypes.includes(mime)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only PDF and DOCX formats are allowed.'));
  }
};

export const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  }
});

// Upload and review resume
export const uploadAndReviewResume = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        status: 'error',
        message: 'No resume file uploaded.'
      });
    }

    const user = await User.findById(req.user.id);
    const targetRole = user?.target_role || 'Software Engineer';

    // 1. Extract text from PDF / DOCX
    let extractedText = '';
    try {
      extractedText = await extractTextFromFile(req.file.path, req.file.mimetype);
    } catch (parseError) {
      // Clean up file if parsing fails
      if (fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
      return res.status(400).json({
        status: 'error',
        message: `Failed to extract text from document: ${parseError.message}`
      });
    }

    // Validate that some text was extracted
    if (!extractedText.trim()) {
      if (fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
      return res.status(400).json({
        status: 'error',
        message: 'Failed to extract text. The document appears to be empty or image-only scanned.'
      });
    }

    // 2. Perform AI ATS analysis
    const analysis = await analyzeResume(extractedText, targetRole);

    // 3. Save details to MongoDB
    const resumeDoc = new Resume({
      userId: req.user.id,
      fileName: req.file.originalname,
      filePath: req.file.path,
      text: extractedText,
      analysis
    });

    await resumeDoc.save();

    return res.status(201).json({
      status: 'success',
      message: 'Resume reviewed successfully.',
      data: {
        resumeId: resumeDoc._id,
        fileName: resumeDoc.fileName,
        analysis: resumeDoc.analysis
      }
    });

  } catch (error) {
    // Delete file if error occurs after file creation
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    next(error);
  }
};

// Retrieve user's resume analysis history
export const getResumeHistory = async (req, res, next) => {
  try {
    const resumes = await Resume.find({ userId: req.user.id })
      .select('fileName analysis createdAt')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      status: 'success',
      results: resumes.length,
      data: { resumes }
    });
  } catch (error) {
    next(error);
  }
};

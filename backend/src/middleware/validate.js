// Generic validation middleware
export const validate = (schema) => {
  return (req, res, next) => {
    const errors = [];
    
    Object.keys(schema).forEach((key) => {
      const rules = schema[key];
      const val = req.body[key];

      // Required check
      if (rules.required && (val === undefined || val === null || val === '')) {
        errors.push(`${key} is required`);
        return;
      }

      // Type, MinLength, Enum, and Format checks if value is present
      if (val !== undefined && val !== null && val !== '') {
        if (rules.type && typeof val !== rules.type) {
          errors.push(`${key} must be of type ${rules.type}`);
        }
        if (rules.isArray && !Array.isArray(val)) {
          errors.push(`${key} must be an array`);
        }
        if (rules.enum && !rules.enum.includes(val)) {
          errors.push(`${key} must be one of: ${rules.enum.join(', ')}`);
        }
        if (rules.isEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
          errors.push(`${key} must be a valid email address`);
        }
        if (rules.minLength && typeof val === 'string' && val.length < rules.minLength) {
          errors.push(`${key} must be at least ${rules.minLength} characters long`);
        }
      }
    });

    if (errors.length > 0) {
      return res.status(400).json({
        status: 'error',
        message: 'Validation failed',
        errors
      });
    }

    next();
  };
};

// User Registration Validation Schema
export const registerSchema = {
  name: { required: true, type: 'string', minLength: 2 },
  email: { required: true, type: 'string', isEmail: true },
  password: { required: true, type: 'string', minLength: 6 },
  role: { type: 'string', enum: ['Student', 'Admin'] },
  target_role: { type: 'string' },
  skill_level: { type: 'string', enum: ['Beginner', 'Intermediate', 'Advanced'] }
};

// User Login Validation Schema
export const loginSchema = {
  email: { required: true, type: 'string', isEmail: true },
  password: { required: true, type: 'string' }
};

// Coding Problem Validation Schema
export const problemSchema = {
  id: { required: true, type: 'string' },
  title: { required: true, type: 'string' },
  difficulty: { required: true, type: 'string', enum: ['Easy', 'Medium', 'Hard'] },
  topic: { required: true, type: 'string' },
  description: { required: true, type: 'string' },
  company_tags: { isArray: true },
  link: { type: 'string' }
};

// Interview Question Validation Schema
export const questionSchema = {
  id: { required: true, type: 'string' },
  question: { required: true, type: 'string' },
  category: { required: true, type: 'string', enum: ['Behavioral', 'Technical', 'System Design'] },
  role: { required: true, type: 'string' },
  difficulty: { required: true, type: 'string', enum: ['Easy', 'Medium', 'Hard'] }
};

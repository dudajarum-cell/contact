const { body, validationResult } = require('express-validator');

// Validation rules for creating a contact
const createContactRules = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ max: 100 }).withMessage('Name cannot exceed 100 characters')
    .escape(),

  body('phone')
    .trim()
    .notEmpty().withMessage('Phone number is required')
    .matches(/^\+?[0-9\s\-().]{7,20}$/).withMessage('Invalid phone number format'),

  body('email')
    .optional({ checkFalsy: true })
    .trim()
    .isEmail().withMessage('Invalid email address')
    .normalizeEmail(),

  body('address')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 300 }).withMessage('Address cannot exceed 300 characters')
    .escape(),
];

// Validation rules for updating (same but all optional)
const updateContactRules = [
  body('name')
    .optional()
    .trim()
    .notEmpty().withMessage('Name cannot be empty')
    .isLength({ max: 100 }).withMessage('Name cannot exceed 100 characters')
    .escape(),

  body('phone')
    .optional()
    .trim()
    .notEmpty().withMessage('Phone cannot be empty')
    .matches(/^\+?[0-9\s\-().]{7,20}$/).withMessage('Invalid phone number format'),

  body('email')
    .optional({ checkFalsy: true })
    .trim()
    .isEmail().withMessage('Invalid email address')
    .normalizeEmail(),

  body('address')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 300 }).withMessage('Address cannot exceed 300 characters')
    .escape(),
];

// Middleware to check validation results
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }
  next();
};

module.exports = { createContactRules, updateContactRules, handleValidationErrors };

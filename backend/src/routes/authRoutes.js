const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { register, login, googleLogin, getMe } = require('../controllers/authController');
const { handleValidationErrors } = require('../middleware/validate');
const { protect } = require('../middleware/authMiddleware');

const registerRules = [
  body('name').trim().notEmpty().withMessage('Ism kiritilishi shart').isLength({ max: 100 }).escape(),
  body('email').trim().isEmail().withMessage('Noto\'g\'ri email').normalizeEmail(),
  body('password').isLength({ min: 6 }).withMessage('Parol kamida 6 ta belgi'),
];

const loginRules = [
  body('email').trim().isEmail().withMessage('Noto\'g\'ri email').normalizeEmail(),
  body('password').notEmpty().withMessage('Parol kiritilishi shart'),
];

const googleLoginRules = [
  body('credential').trim().notEmpty().withMessage('Google credential yuborilmadi'),
];

router.post('/register', registerRules, handleValidationErrors, register);
router.post('/login', loginRules, handleValidationErrors, login);
router.post('/google', googleLoginRules, handleValidationErrors, googleLogin);
router.get('/me', protect, getMe);

module.exports = router;

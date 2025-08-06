const express = require('express');
const { body } = require('express-validator');
const {
  register,
  login,
  getMe,
  updateProfile,
  changePassword,
  logout,
  forgotPassword,
  resetPassword,
  upgradeToTeacher,
  verifyEmail
} = require('../controllers/unifiedAuthController');
const { protect, isStudent, isTeacher, isAdmin } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errorHandler');

const router = express.Router();

// Validation middleware
const validateRegister = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2 and 50 characters'),
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
  body('role')
    .optional()
    .isIn(['student', 'teacher', 'admin'])
    .withMessage('Role must be student, teacher, or admin')
];

const validateLogin = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
  body('role')
    .optional()
    .isIn(['student', 'teacher', 'admin'])
    .withMessage('Role must be student, teacher, or admin')
];

const validateUpdateProfile = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2 and 50 characters'),
  body('email')
    .optional()
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('bio')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('Bio cannot be more than 1000 characters')
];

const validateChangePassword = [
  body('currentPassword')
    .notEmpty()
    .withMessage('Current password is required'),
  body('newPassword')
    .isLength({ min: 6 })
    .withMessage('New password must be at least 6 characters long')
];

const validateForgotPassword = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('role')
    .optional()
    .isIn(['student', 'teacher', 'admin'])
    .withMessage('Role must be student, teacher, or admin')
];

const validateResetPassword = [
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
  body('role')
    .optional()
    .isIn(['student', 'teacher', 'admin'])
    .withMessage('Role must be student, teacher, or admin')
];

const validateUpgradeToTeacher = [
  body('expertise')
    .optional()
    .isArray()
    .withMessage('Expertise must be an array'),
  body('experience')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Experience must be a positive number'),
  body('education')
    .optional()
    .isArray()
    .withMessage('Education must be an array'),
  body('certifications')
    .optional()
    .isArray()
    .withMessage('Certifications must be an array')
];

// Public Routes
router.post('/register', validateRegister, asyncHandler(register));
router.post('/login', validateLogin, asyncHandler(login));
router.post('/forgot-password', validateForgotPassword, asyncHandler(forgotPassword));
router.put('/reset-password/:resetToken', validateResetPassword, asyncHandler(resetPassword));
router.get('/verify-email/:token', asyncHandler(verifyEmail));

// Protected Routes
router.get('/me', protect, asyncHandler(getMe));
router.put('/me', protect, validateUpdateProfile, asyncHandler(updateProfile));
router.put('/change-password', protect, validateChangePassword, asyncHandler(changePassword));
router.post('/logout', protect, asyncHandler(logout));

// Student-specific routes
router.post('/upgrade-to-teacher', protect, isStudent, validateUpgradeToTeacher, asyncHandler(upgradeToTeacher));

module.exports = router; 
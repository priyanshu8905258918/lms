const express = require('express');
const { body } = require('express-validator');
const {
  getCourses,
  getCourse,
  createCourse,
  updateCourse,
  deleteCourse,
  addLesson,
  updateLesson,
  deleteLesson,
  enrollInCourse,
  updateProgress,
  addReview,
  getInstructorCourses,
  getFeaturedCourses
} = require('../controllers/courseController');
const { protect, authorize, isInstructor, isOwner } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errorHandler');
const Course = require('../models/Course');

const router = express.Router();

// Validation middleware
const validateCreateCourse = [
  body('title')
    .trim()
    .isLength({ min: 5, max: 100 })
    .withMessage('Title must be between 5 and 100 characters'),
  body('description')
    .trim()
    .isLength({ min: 20, max: 2000 })
    .withMessage('Description must be between 20 and 2000 characters'),
  body('shortDescription')
    .trim()
    .isLength({ min: 10, max: 200 })
    .withMessage('Short description must be between 10 and 200 characters'),
  body('category')
    .isIn([
      'Crop Management',
      'Soil Science',
      'Pest Control',
      'Organic Farming',
      'Hydroponics',
      'Livestock Management',
      'Agricultural Technology',
      'Sustainable Farming',
      'Marketing & Sales',
      'Other'
    ])
    .withMessage('Invalid category'),
  body('level')
    .isIn(['Beginner', 'Intermediate', 'Advanced'])
    .withMessage('Invalid level'),
  body('price')
    .isFloat({ min: 0 })
    .withMessage('Price must be a positive number'),
  body('originalPrice')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Original price must be a positive number')
];

const validateUpdateCourse = [
  body('title')
    .optional()
    .trim()
    .isLength({ min: 5, max: 100 })
    .withMessage('Title must be between 5 and 100 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ min: 20, max: 2000 })
    .withMessage('Description must be between 20 and 2000 characters'),
  body('category')
    .optional()
    .isIn([
      'Crop Management',
      'Soil Science',
      'Pest Control',
      'Organic Farming',
      'Hydroponics',
      'Livestock Management',
      'Agricultural Technology',
      'Sustainable Farming',
      'Marketing & Sales',
      'Other'
    ])
    .withMessage('Invalid category'),
  body('level')
    .optional()
    .isIn(['Beginner', 'Intermediate', 'Advanced'])
    .withMessage('Invalid level'),
  body('price')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Price must be a positive number')
];

const validateAddLesson = [
  body('title')
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage('Lesson title must be between 3 and 100 characters'),
  body('description')
    .trim()
    .isLength({ min: 10, max: 500 })
    .withMessage('Lesson description must be between 10 and 500 characters'),
  body('videoUrl')
    .notEmpty()
    .withMessage('Video URL is required'),
  body('videoDuration')
    .isInt({ min: 1 })
    .withMessage('Video duration must be a positive number'),
  body('order')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Order must be a positive number')
];

const validateUpdateLesson = [
  body('title')
    .optional()
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage('Lesson title must be between 3 and 100 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ min: 10, max: 500 })
    .withMessage('Lesson description must be between 10 and 500 characters'),
  body('videoUrl')
    .optional()
    .notEmpty()
    .withMessage('Video URL cannot be empty'),
  body('videoDuration')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Video duration must be a positive number')
];

const validateAddReview = [
  body('rating')
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be between 1 and 5'),
  body('comment')
    .trim()
    .isLength({ min: 10, max: 500 })
    .withMessage('Review comment must be between 10 and 500 characters')
];

// Public routes
router.get('/', asyncHandler(getCourses));
router.get('/featured', asyncHandler(getFeaturedCourses));
router.get('/:id', asyncHandler(getCourse));

// Protected routes
router.use(protect); // All routes below this require authentication

// Student routes
router.post('/:id/enroll', asyncHandler(enrollInCourse));
router.put('/:id/progress', asyncHandler(updateProgress));
router.post('/:id/reviews', validateAddReview, asyncHandler(addReview));

// Instructor routes
router.get('/instructor/my-courses', authorize('instructor', 'admin'), asyncHandler(getInstructorCourses));
router.post('/', authorize('instructor', 'admin'), validateCreateCourse, asyncHandler(createCourse));
router.put('/:id', authorize('instructor', 'admin'), validateUpdateCourse, isOwner(Course), asyncHandler(updateCourse));
router.delete('/:id', authorize('instructor', 'admin'), isOwner(Course), asyncHandler(deleteCourse));

// Lesson management (Instructor only)
router.post('/:id/lessons', authorize('instructor', 'admin'), validateAddLesson, isOwner(Course), asyncHandler(addLesson));
router.put('/:courseId/lessons/:lessonId', authorize('instructor', 'admin'), validateUpdateLesson, isOwner(Course), asyncHandler(updateLesson));
router.delete('/:courseId/lessons/:lessonId', authorize('instructor', 'admin'), isOwner(Course), asyncHandler(deleteLesson));

module.exports = router; 
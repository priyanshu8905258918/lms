const express = require('express');
const router = express.Router();

const {
  getAllStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
  enrollInCourse,
  updateCourseProgress,
  getStudentStats,
  updateStudentStatus,
  updateMembershipLevel,
  addToWishlist,
  removeFromWishlist,
  getWishlist
} = require('../controllers/studentController');

const { protect, authorize, isAdmin, isStudent } = require('../middleware/auth');

// Public routes (if any)
// router.get('/public/:id', getStudentById);

// Protected routes - Admin only
router.route('/')
  .get(protect, authorize('admin'), getAllStudents)
  .post(protect, authorize('admin'), createStudent);

router.route('/:id')
  .get(protect, authorize('admin'), getStudentById)
  .put(protect, authorize('admin'), updateStudent)
  .delete(protect, authorize('admin'), deleteStudent);

// Student management routes - Admin only
router.route('/:id/status')
  .put(protect, authorize('admin'), updateStudentStatus);

router.route('/:id/membership')
  .put(protect, authorize('admin'), updateMembershipLevel);

router.route('/:id/stats')
  .get(protect, authorize('admin'), getStudentStats);

// Course enrollment routes - Admin only
router.route('/:id/enroll')
  .post(protect, authorize('admin'), enrollInCourse);

router.route('/:id/progress')
  .put(protect, authorize('admin'), updateCourseProgress);

// Wishlist routes - Admin only
router.route('/:id/wishlist')
  .get(protect, authorize('admin'), getWishlist)
  .post(protect, authorize('admin'), addToWishlist);

router.route('/:id/wishlist/:courseId')
  .delete(protect, authorize('admin'), removeFromWishlist);

// Student self-service routes (when student is logged in)
router.route('/me/profile')
  .get(protect, isStudent, (req, res) => {
    res.status(200).json({
      success: true,
      data: req.user
    });
  })
  .put(protect, isStudent, (req, res) => {
    // Update own profile - this would be handled by auth controller
    res.status(200).json({
      success: true,
      message: 'Profile updated successfully'
    });
  });

router.route('/me/stats')
  .get(protect, isStudent, (req, res) => {
    const stats = {
      totalCoursesEnrolled: req.user.totalCoursesEnrolled,
      totalCoursesCompleted: req.user.totalCoursesCompleted,
      totalLearningHours: req.user.totalLearningHours,
      averageGrade: req.user.averageGrade,
      completionRate: req.user.completionRate,
      certificatesEarned: req.user.certificates ? req.user.certificates.length : 0,
      membershipLevel: req.user.membershipLevel,
      studentStatus: req.user.studentStatus
    };

    res.status(200).json({
      success: true,
      data: stats
    });
  });

router.route('/me/wishlist')
  .get(protect, isStudent, (req, res) => {
    res.status(200).json({
      success: true,
      data: req.user.wishlist || []
    });
  });

module.exports = router; 
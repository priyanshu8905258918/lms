const Student = require('../models/Student');
const Teacher = require('../models/Teacher');
const Admin = require('../models/Admin');
const { AppError, asyncHandler } = require('../middleware/errorHandler');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

/**
 * Generate JWT Token
 */
const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE
  });
};

/**
 * Get User Model by Role
 */
const getUserModel = (role) => {
  switch (role) {
    case 'student':
      return Student;
    case 'teacher':
      return Teacher;
    case 'admin':
      return Admin;
    default:
      throw new AppError('Invalid user role', 400);
  }
};

/**
 * @desc    Register user (Student, Teacher, or Admin)
 * @route   POST /api/auth/register
 * @access  Public
 */
const register = asyncHandler(async (req, res, next) => {
  const { name, email, password, role = 'student', ...additionalData } = req.body;

  // Validate role
  if (!['student', 'teacher', 'admin'].includes(role)) {
    return next(new AppError('Invalid role. Must be student, teacher, or admin', 400));
  }

  // Get appropriate model
  const UserModel = getUserModel(role);

  // Check if user already exists
  const userExists = await UserModel.findOne({ email });
  if (userExists) {
    return next(new AppError('User already exists', 400));
  }

  // Create user with role-specific data
  const userData = {
    name,
    email,
    password,
    ...additionalData
  };

  const user = await UserModel.create(userData);

  // Generate token
  const token = generateToken(user._id, role);

  // Update last login
  user.lastLogin = new Date();
  await user.save();

  res.status(201).json({
    success: true,
    message: `${role.charAt(0).toUpperCase() + role.slice(1)} registered successfully`,
    data: {
      user: user.getPublicProfile(),
      token
    }
  });
});

/**
 * @desc    Login user (Student, Teacher, or Admin)
 * @route   POST /api/auth/login
 * @access  Public
 */
const login = asyncHandler(async (req, res, next) => {
  const { email, password, role = 'student' } = req.body;

  // Check if email and password are provided
  if (!email || !password) {
    return next(new AppError('Please provide email and password', 400));
  }

  // Validate role
  if (!['student', 'teacher', 'admin'].includes(role)) {
    return next(new AppError('Invalid role. Must be student, teacher, or admin', 400));
  }

  // Get appropriate model
  const UserModel = getUserModel(role);

  // Check if user exists and password is correct
  const user = await UserModel.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    return next(new AppError('Invalid credentials', 401));
  }

  // Check if user is active
  if (!user.isActive) {
    return next(new AppError('Account is deactivated', 401));
  }

  // Role-specific status checks
  if (role === 'teacher' && user.teacherStatus === 'suspended') {
    return next(new AppError('Teacher account is suspended', 401));
  }

  if (role === 'admin' && user.adminStatus === 'suspended') {
    return next(new AppError('Admin account is suspended', 401));
  }

  // Generate token
  const token = generateToken(user._id, role);

  // Update last login
  user.lastLogin = new Date();
  await user.save();

  res.status(200).json({
    success: true,
    message: 'Login successful',
    data: {
      user: user.getPublicProfile(),
      token
    }
  });
});

/**
 * @desc    Get current user profile
 * @route   GET /api/auth/me
 * @access  Private
 */
const getMe = asyncHandler(async (req, res, next) => {
  const { role, id } = req.user;

  // Get appropriate model
  const UserModel = getUserModel(role);

  let user;
  if (role === 'student') {
    user = await UserModel.findById(id)
      .populate('enrolledCourses.course', 'title thumbnail price instructor')
      .populate('enrolledCourses.course.instructor', 'name avatar');
  } else if (role === 'teacher') {
    user = await UserModel.findById(id)
      .populate('courses', 'title thumbnail price status');
  } else {
    user = await UserModel.findById(id);
  }

  if (!user) {
    return next(new AppError('User not found', 404));
  }

  res.status(200).json({
    success: true,
    data: {
      user: user.getPublicProfile()
    }
  });
});

/**
 * @desc    Update user profile
 * @route   PUT /api/auth/me
 * @access  Private
 */
const updateProfile = asyncHandler(async (req, res, next) => {
  const { role, id } = req.user;
  const updateData = req.body;

  // Get appropriate model
  const UserModel = getUserModel(role);

  // Check if email is being updated and if it already exists
  if (updateData.email) {
    const emailExists = await UserModel.findOne({ 
      email: updateData.email, 
      _id: { $ne: id } 
    });
    if (emailExists) {
      return next(new AppError('Email already exists', 400));
    }
  }

  // Update user
  const user = await UserModel.findByIdAndUpdate(
    id,
    updateData,
    {
      new: true,
      runValidators: true
    }
  );

  if (!user) {
    return next(new AppError('User not found', 404));
  }

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully',
    data: {
      user: user.getPublicProfile()
    }
  });
});

/**
 * @desc    Change password
 * @route   PUT /api/auth/change-password
 * @access  Private
 */
const changePassword = asyncHandler(async (req, res, next) => {
  const { role, id } = req.user;
  const { currentPassword, newPassword } = req.body;

  // Get appropriate model
  const UserModel = getUserModel(role);

  // Get user with password
  const user = await UserModel.findById(id).select('+password');

  if (!user) {
    return next(new AppError('User not found', 404));
  }

  // Check current password
  if (!(await user.comparePassword(currentPassword))) {
    return next(new AppError('Current password is incorrect', 400));
  }

  // Update password
  user.password = newPassword;
  await user.save();

  res.status(200).json({
    success: true,
    message: 'Password changed successfully'
  });
});

/**
 * @desc    Logout user
 * @route   POST /api/auth/logout
 * @access  Private
 */
const logout = asyncHandler(async (req, res, next) => {
  // In a stateless JWT system, logout is handled client-side
  // by removing the token. However, you could implement a blacklist
  // or use refresh tokens for more security.

  res.status(200).json({
    success: true,
    message: 'Logged out successfully'
  });
});

/**
 * @desc    Request password reset
 * @route   POST /api/auth/forgot-password
 * @access  Public
 */
const forgotPassword = asyncHandler(async (req, res, next) => {
  const { email, role = 'student' } = req.body;

  // Validate role
  if (!['student', 'teacher', 'admin'].includes(role)) {
    return next(new AppError('Invalid role. Must be student, teacher, or admin', 400));
  }

  // Get appropriate model
  const UserModel = getUserModel(role);

  const user = await UserModel.findOne({ email });
  if (!user) {
    return next(new AppError('User not found', 404));
  }

  // Generate reset token
  const resetToken = user.getResetPasswordToken();
  await user.save();

  // TODO: Send email with reset link
  // For now, just return the token (in production, send via email)
  const resetUrl = `${req.protocol}://${req.get('host')}/api/auth/reset-password/${resetToken}?role=${role}`;

  res.status(200).json({
    success: true,
    message: 'Password reset email sent',
    data: {
      resetUrl // Remove this in production
    }
  });
});

/**
 * @desc    Reset password
 * @route   PUT /api/auth/reset-password/:resetToken
 * @access  Public
 */
const resetPassword = asyncHandler(async (req, res, next) => {
  const { resetToken } = req.params;
  const { password, role = 'student' } = req.body;

  // Validate role
  if (!['student', 'teacher', 'admin'].includes(role)) {
    return next(new AppError('Invalid role. Must be student, teacher, or admin', 400));
  }

  // Get appropriate model
  const UserModel = getUserModel(role);

  // Get hashed token
  const resetPasswordToken = crypto
    .createHash('sha256')
    .update(resetToken)
    .digest('hex');

  const user = await UserModel.findOne({
    passwordResetToken: resetPasswordToken,
    passwordResetExpires: { $gt: Date.now() }
  });

  if (!user) {
    return next(new AppError('Invalid reset token', 400));
  }

  // Set new password
  user.password = password;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  await user.save();

  // Generate token
  const token = generateToken(user._id, role);

  res.status(200).json({
    success: true,
    message: 'Password reset successful',
    data: {
      user: user.getPublicProfile(),
      token
    }
  });
});

/**
 * @desc    Upgrade student to teacher
 * @route   POST /api/auth/upgrade-to-teacher
 * @access  Private (Student)
 */
const upgradeToTeacher = asyncHandler(async (req, res, next) => {
  const { id } = req.user;
  const { expertise, experience, education, certifications } = req.body;

  // Check if user is a student
  if (req.user.role !== 'student') {
    return next(new AppError('Only students can upgrade to teacher', 400));
  }

  // Get student data
  const student = await Student.findById(id);
  if (!student) {
    return next(new AppError('Student not found', 404));
  }

  // Create teacher account
  const teacherData = {
    name: student.name,
    email: student.email,
    password: student.password, // This will be re-hashed
    avatar: student.avatar,
    bio: student.bio,
    phone: student.phone,
    address: student.address,
    expertise: expertise || [],
    teachingExperience: {
      years: experience || 0
    },
    education: education || [],
    certifications: certifications || [],
    teacherStatus: 'pending',
    verificationStatus: 'pending'
  };

  const teacher = await Teacher.create(teacherData);

  // Deactivate student account
  student.isActive = false;
  await student.save();

  // Generate token
  const token = generateToken(teacher._id, 'teacher');

  res.status(200).json({
    success: true,
    message: 'Successfully upgraded to teacher. Account pending verification.',
    data: {
      user: teacher.getPublicProfile(),
      token
    }
  });
});

/**
 * @desc    Verify email
 * @route   GET /api/auth/verify-email/:token
 * @access  Public
 */
const verifyEmail = asyncHandler(async (req, res, next) => {
  const { token } = req.params;
  const { role = 'student' } = req.query;

  // Validate role
  if (!['student', 'teacher', 'admin'].includes(role)) {
    return next(new AppError('Invalid role', 400));
  }

  // Get appropriate model
  const UserModel = getUserModel(role);

  // Get hashed token
  const emailVerificationToken = crypto
    .createHash('sha256')
    .update(token)
    .digest('hex');

  const user = await UserModel.findOne({
    emailVerificationToken,
    emailVerificationExpires: { $gt: Date.now() }
  });

  if (!user) {
    return next(new AppError('Invalid verification token', 400));
  }

  // Verify email
  user.isEmailVerified = true;
  user.emailVerificationToken = undefined;
  user.emailVerificationExpires = undefined;
  await user.save();

  res.status(200).json({
    success: true,
    message: 'Email verified successfully'
  });
});

module.exports = {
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
}; 
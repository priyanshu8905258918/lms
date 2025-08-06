const Student = require('../models/Student');
const { AppError, asyncHandler } = require('../middleware/errorHandler');

const getAllStudents = asyncHandler(async (req, res, next) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;

  const filter = {};
  
  if (req.query.search) {
    filter.$or = [
      { name: { $regex: req.query.search, $options: 'i' } },
      { email: { $regex: req.query.search, $options: 'i' } }
    ];
  }

  if (req.query.status) {
    filter.studentStatus = req.query.status;
  }

  if (req.query.membershipLevel) {
    filter.membershipLevel = req.query.membershipLevel;
  }

  const students = await Student.find(filter)
    .select('-password -emailVerificationToken -passwordResetToken')
    .skip(skip)
    .limit(limit)
    .sort({ createdAt: -1 });

  const total = await Student.countDocuments(filter);

  res.status(200).json({
    success: true,
    count: students.length,
    total,
    page,
    pages: Math.ceil(total / limit),
    data: students
  });
});

const getStudentById = asyncHandler(async (req, res, next) => {
  const student = await Student.findById(req.params.id)
    .select('-password -emailVerificationToken -passwordResetToken')
    .populate('enrolledCourses.course', 'title thumbnail price instructor')
    .populate('enrolledCourses.course.instructor', 'name avatar');

  if (!student) {
    return next(new AppError('Student not found', 404));
  }

  res.status(200).json({
    success: true,
    data: student
  });
});

const createStudent = asyncHandler(async (req, res, next) => {
  const student = await Student.create(req.body);

  res.status(201).json({
    success: true,
    message: 'Student created successfully',
    data: student.getPublicProfile()
  });
});

const updateStudent = asyncHandler(async (req, res, next) => {
  const student = await Student.findByIdAndUpdate(
    req.params.id,
    req.body,
    {
      new: true,
      runValidators: true
    }
  ).select('-password -emailVerificationToken -passwordResetToken');

  if (!student) {
    return next(new AppError('Student not found', 404));
  }

  res.status(200).json({
    success: true,
    message: 'Student updated successfully',
    data: student
  });
});

const deleteStudent = asyncHandler(async (req, res, next) => {
  const student = await Student.findByIdAndDelete(req.params.id);

  if (!student) {
    return next(new AppError('Student not found', 404));
  }

  res.status(200).json({
    success: true,
    message: 'Student deleted successfully'
  });
});

const enrollInCourse = asyncHandler(async (req, res, next) => {
  const { courseId } = req.body;
  const studentId = req.params.id;

  const student = await Student.findById(studentId);
  if (!student) {
    return next(new AppError('Student not found', 404));
  }

  await student.enrollInCourse(courseId);

  res.status(200).json({
    success: true,
    message: 'Student enrolled in course successfully',
    data: student.getPublicProfile()
  });
});

const updateCourseProgress = asyncHandler(async (req, res, next) => {
  const { courseId, lessonId, completed } = req.body;
  const studentId = req.params.id;

  const student = await Student.findById(studentId);
  if (!student) {
    return next(new AppError('Student not found', 404));
  }

  await student.updateCourseProgress(courseId, lessonId, completed);

  res.status(200).json({
    success: true,
    message: 'Course progress updated successfully',
    data: student.getPublicProfile()
  });
});

const getStudentStats = asyncHandler(async (req, res, next) => {
  const studentId = req.params.id;

  const student = await Student.findById(studentId);
  if (!student) {
    return next(new AppError('Student not found', 404));
  }

  const stats = {
    totalCoursesEnrolled: student.totalCoursesEnrolled,
    totalCoursesCompleted: student.totalCoursesCompleted,
    totalLearningHours: student.totalLearningHours,
    averageGrade: student.averageGrade,
    completionRate: student.completionRate,
    certificatesEarned: student.certificates.length,
    membershipLevel: student.membershipLevel,
    studentStatus: student.studentStatus
  };

  res.status(200).json({
    success: true,
    data: stats
  });
});

const updateStudentStatus = asyncHandler(async (req, res, next) => {
  const { studentStatus } = req.body;
  const studentId = req.params.id;

  const student = await Student.findByIdAndUpdate(
    studentId,
    { studentStatus },
    { new: true, runValidators: true }
  ).select('-password -emailVerificationToken -passwordResetToken');

  if (!student) {
    return next(new AppError('Student not found', 404));
  }

  res.status(200).json({
    success: true,
    message: 'Student status updated successfully',
    data: student
  });
});

const updateMembershipLevel = asyncHandler(async (req, res, next) => {
  const { membershipLevel } = req.body;
  const studentId = req.params.id;

  const student = await Student.findByIdAndUpdate(
    studentId,
    { membershipLevel },
    { new: true, runValidators: true }
  ).select('-password -emailVerificationToken -passwordResetToken');

  if (!student) {
    return next(new AppError('Student not found', 404));
  }

  res.status(200).json({
    success: true,
    message: 'Membership level updated successfully',
    data: student
  });
});

const addToWishlist = asyncHandler(async (req, res, next) => {
  const { courseId } = req.body;
  const studentId = req.params.id;

  const student = await Student.findById(studentId);
  if (!student) {
    return next(new AppError('Student not found', 404));
  }

  if (student.wishlist.includes(courseId)) {
    return next(new AppError('Course already in wishlist', 400));
  }

  student.wishlist.push(courseId);
  await student.save();

  res.status(200).json({
    success: true,
    message: 'Course added to wishlist successfully',
    data: student.getPublicProfile()
  });
});

const removeFromWishlist = asyncHandler(async (req, res, next) => {
  const { courseId } = req.params;
  const studentId = req.params.id;

  const student = await Student.findById(studentId);
  if (!student) {
    return next(new AppError('Student not found', 404));
  }

  student.wishlist = student.wishlist.filter(id => id.toString() !== courseId);
  await student.save();

  res.status(200).json({
    success: true,
    message: 'Course removed from wishlist successfully',
    data: student.getPublicProfile()
  });
});

const getWishlist = asyncHandler(async (req, res, next) => {
  const studentId = req.params.id;

  const student = await Student.findById(studentId)
    .populate('wishlist', 'title thumbnail price instructor')
    .populate('wishlist.instructor', 'name avatar');

  if (!student) {
    return next(new AppError('Student not found', 404));
  }

  res.status(200).json({
    success: true,
    data: student.wishlist
  });
});

module.exports = {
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
}; 
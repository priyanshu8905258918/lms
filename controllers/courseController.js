const Course = require('../models/Course');
const User = require('../models/User');
const { AppError, asyncHandler } = require('../middleware/errorHandler');

/**
 * @desc    Get all courses with filtering and pagination
 * @route   GET /api/courses
 * @access  Public
 */
const getCourses = asyncHandler(async (req, res, next) => {
  const {
    page = 1,
    limit = 10,
    category,
    level,
    instructor,
    search,
    minPrice,
    maxPrice,
    sort = 'createdAt',
    order = 'desc',
    featured
  } = req.query;

  // Build filter object
  const filter = { status: 'published' };

  if (category) filter.category = category;
  if (level) filter.level = level;
  if (instructor) filter.instructor = instructor;
  if (featured === 'true') filter.isFeatured = true;
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = parseFloat(minPrice);
    if (maxPrice) filter.price.$lte = parseFloat(maxPrice);
  }

  // Build search query
  if (search) {
    filter.$text = { $search: search };
  }

  // Build sort object
  const sortObj = {};
  sortObj[sort] = order === 'desc' ? -1 : 1;

  // Calculate pagination
  const skip = (parseInt(page) - 1) * parseInt(limit);

  // Execute query
  const courses = await Course.find(filter)
    .populate('instructor', 'name avatar instructorProfile')
    .sort(sortObj)
    .skip(skip)
    .limit(parseInt(limit))
    .select('-lessons'); // Don't include lessons in list view

  // Get total count for pagination
  const total = await Course.countDocuments(filter);

  res.status(200).json({
    success: true,
    count: courses.length,
    total,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      pages: Math.ceil(total / parseInt(limit))
    },
    data: courses
  });
});

/**
 * @desc    Get single course by ID or slug
 * @route   GET /api/courses/:id
 * @access  Public
 */
const getCourse = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  // Check if id is ObjectId or slug
  const isObjectId = /^[0-9a-fA-F]{24}$/.test(id);
  
  let course;
  if (isObjectId) {
    course = await Course.findById(id)
      .populate('instructor', 'name avatar bio instructorProfile')
      .populate('reviews.user', 'name avatar');
  } else {
    course = await Course.findOne({ slug: id, status: 'published' })
      .populate('instructor', 'name avatar bio instructorProfile')
      .populate('reviews.user', 'name avatar');
  }

  if (!course) {
    return next(new AppError('Course not found', 404));
  }

  // Check if user is enrolled (if authenticated)
  let isEnrolled = false;
  let userProgress = null;
  
  if (req.user) {
    const enrollment = course.enrolledStudents.find(
      enrollment => enrollment.student.toString() === req.user._id.toString()
    );
    
    if (enrollment) {
      isEnrolled = true;
      userProgress = {
        progress: enrollment.progress,
        completedLessons: enrollment.completedLessons,
        lastAccessed: enrollment.lastAccessed
      };
    }
  }

  res.status(200).json({
    success: true,
    data: {
      course,
      isEnrolled,
      userProgress
    }
  });
});

/**
 * @desc    Create new course
 * @route   POST /api/courses
 * @access  Private (Instructor/Admin)
 */
const createCourse = asyncHandler(async (req, res, next) => {
  const {
    title,
    description,
    shortDescription,
    category,
    level,
    price,
    originalPrice,
    requirements,
    learningOutcomes,
    tags,
    language,
    maxStudents,
    startDate,
    endDate,
    certificate
  } = req.body;

  // Create course
  const course = await Course.create({
    title,
    description,
    shortDescription,
    instructor: req.user._id,
    category,
    level,
    price,
    originalPrice,
    requirements: requirements ? requirements.split(',').map(item => item.trim()) : [],
    learningOutcomes: learningOutcomes ? learningOutcomes.split(',').map(item => item.trim()) : [],
    tags: tags ? tags.split(',').map(item => item.trim()) : [],
    language,
    maxStudents: maxStudents || null,
    startDate: startDate || null,
    endDate: endDate || null,
    certificate: certificate !== undefined ? certificate : true
  });

  res.status(201).json({
    success: true,
    message: 'Course created successfully',
    data: course
  });
});

/**
 * @desc    Update course
 * @route   PUT /api/courses/:id
 * @access  Private (Course Owner/Admin)
 */
const updateCourse = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const updateData = req.body;

  const course = await Course.findById(id);

  if (!course) {
    return next(new AppError('Course not found', 404));
  }

  // Check ownership
  if (course.instructor.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return next(new AppError('Not authorized to update this course', 403));
  }

  // Update course
  const updatedCourse = await Course.findByIdAndUpdate(
    id,
    updateData,
    {
      new: true,
      runValidators: true
    }
  );

  res.status(200).json({
    success: true,
    message: 'Course updated successfully',
    data: updatedCourse
  });
});

/**
 * @desc    Delete course
 * @route   DELETE /api/courses/:id
 * @access  Private (Course Owner/Admin)
 */
const deleteCourse = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const course = await Course.findById(id);

  if (!course) {
    return next(new AppError('Course not found', 404));
  }

  // Check ownership
  if (course.instructor.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return next(new AppError('Not authorized to delete this course', 403));
  }

  await course.remove();

  res.status(200).json({
    success: true,
    message: 'Course deleted successfully'
  });
});

/**
 * @desc    Add lesson to course
 * @route   POST /api/courses/:id/lessons
 * @access  Private (Course Owner/Admin)
 */
const addLesson = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const {
    title,
    description,
    videoUrl,
    videoDuration,
    isPreview = false,
    order
  } = req.body;

  const course = await Course.findById(id);

  if (!course) {
    return next(new AppError('Course not found', 404));
  }

  // Check ownership
  if (course.instructor.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return next(new AppError('Not authorized to add lessons to this course', 403));
  }

  // Add lesson
  course.lessons.push({
    title,
    description,
    videoUrl,
    videoDuration,
    isPreview,
    order: order || course.lessons.length + 1
  });

  await course.save();

  res.status(201).json({
    success: true,
    message: 'Lesson added successfully',
    data: course.lessons[course.lessons.length - 1]
  });
});

/**
 * @desc    Update lesson
 * @route   PUT /api/courses/:courseId/lessons/:lessonId
 * @access  Private (Course Owner/Admin)
 */
const updateLesson = asyncHandler(async (req, res, next) => {
  const { courseId, lessonId } = req.params;
  const updateData = req.body;

  const course = await Course.findById(courseId);

  if (!course) {
    return next(new AppError('Course not found', 404));
  }

  // Check ownership
  if (course.instructor.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return next(new AppError('Not authorized to update lessons in this course', 403));
  }

  // Find and update lesson
  const lesson = course.lessons.id(lessonId);
  if (!lesson) {
    return next(new AppError('Lesson not found', 404));
  }

  Object.assign(lesson, updateData);
  await course.save();

  res.status(200).json({
    success: true,
    message: 'Lesson updated successfully',
    data: lesson
  });
});

/**
 * @desc    Delete lesson
 * @route   DELETE /api/courses/:courseId/lessons/:lessonId
 * @access  Private (Course Owner/Admin)
 */
const deleteLesson = asyncHandler(async (req, res, next) => {
  const { courseId, lessonId } = req.params;

  const course = await Course.findById(courseId);

  if (!course) {
    return next(new AppError('Course not found', 404));
  }

  // Check ownership
  if (course.instructor.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return next(new AppError('Not authorized to delete lessons from this course', 403));
  }

  // Remove lesson
  course.lessons.pull(lessonId);
  await course.save();

  res.status(200).json({
    success: true,
    message: 'Lesson deleted successfully'
  });
});

/**
 * @desc    Enroll in course
 * @route   POST /api/courses/:id/enroll
 * @access  Private
 */
const enrollInCourse = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const course = await Course.findById(id);

  if (!course) {
    return next(new AppError('Course not found', 404));
  }

  if (course.status !== 'published') {
    return next(new AppError('Course is not available for enrollment', 400));
  }

  // Check if already enrolled
  const isEnrolled = course.enrolledStudents.some(
    enrollment => enrollment.student.toString() === req.user._id.toString()
  );

  if (isEnrolled) {
    return next(new AppError('Already enrolled in this course', 400));
  }

  // Check max students limit
  if (course.maxStudents && course.enrolledStudents.length >= course.maxStudents) {
    return next(new AppError('Course is full', 400));
  }

  // Enroll student
  await course.enrollStudent(req.user._id);

  // Update user's enrolled courses
  await User.findByIdAndUpdate(req.user._id, {
    $addToSet: {
      enrolledCourses: {
        course: course._id,
        enrolledAt: new Date(),
        progress: 0,
        completedLessons: []
      }
    }
  });

  res.status(200).json({
    success: true,
    message: 'Successfully enrolled in course'
  });
});

/**
 * @desc    Update lesson progress
 * @route   PUT /api/courses/:id/progress
 * @access  Private
 */
const updateProgress = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const { lessonId, completed } = req.body;

  const course = await Course.findById(id);

  if (!course) {
    return next(new AppError('Course not found', 404));
  }

  // Check if enrolled
  const enrollment = course.enrolledStudents.find(
    enrollment => enrollment.student.toString() === req.user._id.toString()
  );

  if (!enrollment) {
    return next(new AppError('Not enrolled in this course', 400));
  }

  // Update progress
  await course.updateStudentProgress(req.user._id, lessonId, completed);

  res.status(200).json({
    success: true,
    message: 'Progress updated successfully'
  });
});

/**
 * @desc    Add review to course
 * @route   POST /api/courses/:id/reviews
 * @access  Private
 */
const addReview = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const { rating, comment } = req.body;

  const course = await Course.findById(id);

  if (!course) {
    return next(new AppError('Course not found', 404));
  }

  // Check if enrolled
  const isEnrolled = course.enrolledStudents.some(
    enrollment => enrollment.student.toString() === req.user._id.toString()
  );

  if (!isEnrolled) {
    return next(new AppError('Must be enrolled to review this course', 400));
  }

  // Add review
  await course.addReview(req.user._id, rating, comment);

  res.status(201).json({
    success: true,
    message: 'Review added successfully'
  });
});

/**
 * @desc    Get instructor courses
 * @route   GET /api/courses/instructor/my-courses
 * @access  Private (Instructor)
 */
const getInstructorCourses = asyncHandler(async (req, res, next) => {
  const courses = await Course.find({ instructor: req.user._id })
    .populate('instructor', 'name avatar')
    .sort('-createdAt');

  res.status(200).json({
    success: true,
    count: courses.length,
    data: courses
  });
});

/**
 * @desc    Get featured courses
 * @route   GET /api/courses/featured
 * @access  Public
 */
const getFeaturedCourses = asyncHandler(async (req, res, next) => {
  const courses = await Course.find({ 
    status: 'published', 
    isFeatured: true 
  })
    .populate('instructor', 'name avatar')
    .limit(6)
    .sort('-createdAt');

  res.status(200).json({
    success: true,
    count: courses.length,
    data: courses
  });
});

module.exports = {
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
}; 
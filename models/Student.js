const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const studentSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide a name'],
    trim: true,
    maxlength: [50, 'Name cannot be more than 50 characters']
  },
  email: {
    type: String,
    required: [true, 'Please provide an email'],
    unique: true,
    lowercase: true,
    match: [
      /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
      'Please provide a valid email'
    ]
  },
  password: {
    type: String,
    required: [true, 'Please provide a password'],
    minlength: [6, 'Password must be at least 6 characters'],
    select: false
  },
  avatar: {
    public_id: {
      type: String,
      default: ''
    },
    url: {
      type: String,
      default: 'https://res.cloudinary.com/demo/image/upload/v1312461204/sample.jpg'
    }
  },
  bio: {
    type: String,
    maxlength: [500, 'Bio cannot be more than 500 characters']
  },
  
  dateOfBirth: {
    type: Date
  },
  phone: {
    type: String,
    match: [/^[\+]?[1-9][\d]{0,15}$/, 'Please provide a valid phone number']
  },
  address: {
    street: String,
    city: String,
    state: String,
    country: String,
    zipCode: String
  },
  education: {
    level: {
      type: String,
      enum: ['high_school', 'bachelor', 'master', 'phd', 'other']
    },
    institution: String,
    fieldOfStudy: String,
    graduationYear: Number
  },
  
  interests: [String],
  learningGoals: [String],
  preferredLanguage: {
    type: String,
    default: 'English'
  },
  timezone: {
    type: String,
    default: 'UTC'
  },
  
  enrolledCourses: [{
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course'
    },
    enrolledAt: {
      type: Date,
      default: Date.now
    },
    progress: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    },
    completedLessons: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Lesson'
    }],
    lastAccessed: {
      type: Date,
      default: Date.now
    },
    certificateEarned: {
      type: Boolean,
      default: false
    },
    certificateIssuedAt: Date
  }],
  
  totalCoursesEnrolled: {
    type: Number,
    default: 0
  },
  totalCoursesCompleted: {
    type: Number,
    default: 0
  },
  totalLearningHours: {
    type: Number,
    default: 0
  },
  averageGrade: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  
  certificates: [{
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course'
    },
    issuedAt: {
      type: Date,
      default: Date.now
    },
    certificateId: String,
    grade: Number
  }],
  
  wishlist: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course'
  }],
  favoriteInstructors: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Teacher'
  }],
  
  stripeCustomerId: String,
  subscription: {
    type: String,
    enum: ['free', 'basic', 'premium'],
    default: 'free'
  },
  subscriptionExpiresAt: Date,
  paymentHistory: [{
    amount: Number,
    currency: {
      type: String,
      default: 'USD'
    },
    paymentMethod: String,
    status: {
      type: String,
      enum: ['pending', 'completed', 'failed', 'refunded']
    },
    paidAt: {
      type: Date,
      default: Date.now
    }
  }],
  
  isEmailVerified: {
    type: Boolean,
    default: false
  },
  emailVerificationToken: String,
  emailVerificationExpires: Date,
  passwordResetToken: String,
  passwordResetExpires: Date,
  isActive: {
    type: Boolean,
    default: true
  },
  lastLogin: Date,
  
  studentStatus: {
    type: String,
    enum: ['active', 'inactive', 'suspended'],
    default: 'active'
  },
  membershipLevel: {
    type: String,
    enum: ['bronze', 'silver', 'gold', 'platinum'],
    default: 'bronze'
  }
}, {
  timestamps: true
});

studentSchema.index({ email: 1 });
studentSchema.index({ 'enrolledCourses.course': 1 });
studentSchema.index({ studentStatus: 1 });
studentSchema.index({ membershipLevel: 1 });

studentSchema.pre('save', async function(next) {
  if (!this.isModified('password')) {
    return next();
  }
  
  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

studentSchema.methods.comparePassword = async function(candidatePassword) {
  try {
    return await bcrypt.compare(candidatePassword, this.password);
  } catch (error) {
    throw new Error('Password comparison failed');
  }
};

studentSchema.methods.generateAuthToken = function() {
  return jwt.sign(
    { 
      id: this._id, 
      email: this.email, 
      role: 'student' 
    },
    process.env.JWT_SECRET,
    { 
      expiresIn: process.env.JWT_EXPIRE 
    }
  );
};

studentSchema.methods.getPublicProfile = function() {
  const studentObject = this.toObject();
  
  delete studentObject.password;
  delete studentObject.emailVerificationToken;
  delete studentObject.emailVerificationExpires;
  delete studentObject.passwordResetToken;
  delete studentObject.passwordResetExpires;
  
  return studentObject;
};

studentSchema.methods.getResetPasswordToken = function() {
  const resetToken = crypto.randomBytes(20).toString('hex');

  this.passwordResetToken = crypto
    .createHash('sha256')
    .update(resetToken)
    .digest('hex');

  this.passwordResetExpires = Date.now() + 10 * 60 * 1000;

  return resetToken;
};

studentSchema.methods.enrollInCourse = function(courseId) {
  const existingEnrollment = this.enrolledCourses.find(
    enrollment => enrollment.course.toString() === courseId.toString()
  );
  
  if (existingEnrollment) {
    throw new Error('Already enrolled in this course');
  }
  
  this.enrolledCourses.push({
    course: courseId,
    enrolledAt: new Date(),
    progress: 0,
    completedLessons: [],
    lastAccessed: new Date()
  });
  
  this.totalCoursesEnrolled += 1;
  
  return this.save();
};

studentSchema.methods.updateCourseProgress = function(courseId, lessonId, completed) {
  const enrollment = this.enrolledCourses.find(
    enrollment => enrollment.course.toString() === courseId.toString()
  );
  
  if (!enrollment) {
    throw new Error('Not enrolled in this course');
  }
  
  if (completed && !enrollment.completedLessons.includes(lessonId)) {
    enrollment.completedLessons.push(lessonId);
  }
  
  const course = this.model('Course').findById(courseId);
  if (course && course.lessons) {
    enrollment.progress = Math.round((enrollment.completedLessons.length / course.lessons.length) * 100);
  }
  
  enrollment.lastAccessed = new Date();
  
  return this.save();
};

studentSchema.virtual('fullName').get(function() {
  return this.name;
});

studentSchema.virtual('completionRate').get(function() {
  if (this.totalCoursesEnrolled === 0) return 0;
  return Math.round((this.totalCoursesCompleted / this.totalCoursesEnrolled) * 100);
});

studentSchema.set('toJSON', { virtuals: true });
studentSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Student', studentSchema); 
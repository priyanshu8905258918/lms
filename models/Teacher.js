const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const teacherSchema = new mongoose.Schema({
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
    maxlength: [1000, 'Bio cannot be more than 1000 characters']
  },
  
  title: {
    type: String,
    enum: ['Mr.', 'Mrs.', 'Ms.', 'Dr.', 'Prof.', 'Instructor'],
    default: 'Instructor'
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
  
  education: [{
    degree: String,
    institution: String,
    fieldOfStudy: String,
    graduationYear: Number,
    isVerified: {
      type: Boolean,
      default: false
    }
  }],
  certifications: [{
    name: String,
    issuingOrganization: String,
    issueDate: Date,
    expiryDate: Date,
    certificateId: String,
    isVerified: {
      type: Boolean,
      default: false
    }
  }],
  
  expertise: [String],
  specializations: [String],
  teachingExperience: {
    years: {
      type: Number,
      default: 0
    },
    description: String
  },
  languages: [{
    language: String,
    proficiency: {
      type: String,
      enum: ['basic', 'intermediate', 'fluent', 'native']
    }
  }],
  
  totalStudents: {
    type: Number,
    default: 0
  },
  totalCourses: {
    type: Number,
    default: 0
  },
  totalLessons: {
    type: Number,
    default: 0
  },
  totalRevenue: {
    type: Number,
    default: 0
  },
  averageRating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  totalReviews: {
    type: Number,
    default: 0
  },
  
  courses: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course'
  }],
  publishedCourses: {
    type: Number,
    default: 0
  },
  draftCourses: {
    type: Number,
    default: 0
  },
  
  stripeAccountId: String,
  earnings: {
    totalEarned: {
      type: Number,
      default: 0
    },
    thisMonth: {
      type: Number,
      default: 0
    },
    lastMonth: {
      type: Number,
      default: 0
    },
    pendingPayout: {
      type: Number,
      default: 0
    }
  },
  payoutSchedule: {
    type: String,
    enum: ['weekly', 'monthly'],
    default: 'monthly'
  },
  minimumPayout: {
    type: Number,
    default: 50
  },
  
  availability: {
    isAvailable: {
      type: Boolean,
      default: true
    },
    workingHours: {
      start: String,
      end: String
    },
    timezone: {
      type: String,
      default: 'UTC'
    },
    responseTime: {
      type: Number,
      default: 24
    }
  },
  
  socialLinks: {
    website: String,
    linkedin: String,
    twitter: String,
    youtube: String,
    github: String
  },
  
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
  
  teacherStatus: {
    type: String,
    enum: ['pending', 'active', 'suspended', 'inactive'],
    default: 'pending'
  },
  verificationStatus: {
    type: String,
    enum: ['unverified', 'pending', 'verified', 'rejected'],
    default: 'unverified'
  },
  verificationDocuments: [{
    type: {
      type: String,
      enum: ['id_proof', 'education_certificate', 'experience_certificate', 'other']
    },
    documentUrl: String,
    uploadedAt: {
      type: Date,
      default: Date.now
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending'
    }
  }],
  
  notificationSettings: {
    emailNotifications: {
      type: Boolean,
      default: true
    },
    pushNotifications: {
      type: Boolean,
      default: true
    },
    courseUpdates: {
      type: Boolean,
      default: true
    },
    studentMessages: {
      type: Boolean,
      default: true
    },
    earningsUpdates: {
      type: Boolean,
      default: true
    }
  }
}, {
  timestamps: true
});

teacherSchema.index({ email: 1 });
teacherSchema.index({ teacherStatus: 1 });
teacherSchema.index({ verificationStatus: 1 });
teacherSchema.index({ averageRating: -1 });
teacherSchema.index({ totalStudents: -1 });

teacherSchema.pre('save', async function(next) {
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

teacherSchema.methods.comparePassword = async function(candidatePassword) {
  try {
    return await bcrypt.compare(candidatePassword, this.password);
  } catch (error) {
    throw new Error('Password comparison failed');
  }
};

teacherSchema.methods.generateAuthToken = function() {
  return jwt.sign(
    { 
      id: this._id, 
      email: this.email, 
      role: 'teacher' 
    },
    process.env.JWT_SECRET,
    { 
      expiresIn: process.env.JWT_EXPIRE 
    }
  );
};

teacherSchema.methods.getPublicProfile = function() {
  const teacherObject = this.toObject();
  
  delete teacherObject.password;
  delete teacherObject.emailVerificationToken;
  delete teacherObject.emailVerificationExpires;
  delete teacherObject.passwordResetToken;
  delete teacherObject.passwordResetExpires;
  delete teacherObject.stripeAccountId;
  delete teacherObject.earnings;
  
  return teacherObject;
};

teacherSchema.methods.getResetPasswordToken = function() {
  const resetToken = crypto.randomBytes(20).toString('hex');

  this.passwordResetToken = crypto
    .createHash('sha256')
    .update(resetToken)
    .digest('hex');

  this.passwordResetExpires = Date.now() + 10 * 60 * 1000;

  return resetToken;
};

teacherSchema.methods.addCourse = function(courseId) {
  if (!this.courses.includes(courseId)) {
    this.courses.push(courseId);
    this.totalCourses += 1;
  }
  return this.save();
};

teacherSchema.methods.removeCourse = function(courseId) {
  this.courses = this.courses.filter(id => id.toString() !== courseId.toString());
  this.totalCourses = Math.max(0, this.totalCourses - 1);
  return this.save();
};

teacherSchema.methods.updateEarnings = function(amount) {
  this.earnings.totalEarned += amount;
  this.earnings.thisMonth += amount;
  this.earnings.pendingPayout += amount;
  return this.save();
};

teacherSchema.methods.updateStudentCount = function(count) {
  this.totalStudents = Math.max(0, this.totalStudents + count);
  return this.save();
};

teacherSchema.methods.updateRating = function(newRating) {
  const totalRating = this.averageRating * this.totalReviews + newRating;
  this.totalReviews += 1;
  this.averageRating = totalRating / this.totalReviews;
  return this.save();
};

teacherSchema.virtual('fullName').get(function() {
  return `${this.title} ${this.name}`;
});

teacherSchema.virtual('successRate').get(function() {
  if (this.totalStudents === 0) return 0;
  return Math.round((this.totalStudents / (this.totalStudents + this.draftCourses)) * 100);
});

teacherSchema.virtual('monthlyEarnings').get(function() {
  return this.earnings.thisMonth;
});

teacherSchema.set('toJSON', { virtuals: true });
teacherSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Teacher', teacherSchema); 
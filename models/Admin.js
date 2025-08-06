const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const adminSchema = new mongoose.Schema({
  // Basic Information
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
  
  // Admin-Specific Information
  title: {
    type: String,
    enum: ['Super Admin', 'Admin', 'Moderator', 'Support'],
    default: 'Admin'
  },
  phone: {
    type: String,
    match: [/^[\+]?[1-9][\d]{0,15}$/, 'Please provide a valid phone number']
  },
  department: {
    type: String,
    enum: ['general', 'content', 'support', 'finance', 'technical', 'marketing'],
    default: 'general'
  },
  
  // Admin Permissions & Roles
  permissions: {
    // User Management
    canManageStudents: {
      type: Boolean,
      default: false
    },
    canManageTeachers: {
      type: Boolean,
      default: false
    },
    canManageAdmins: {
      type: Boolean,
      default: false
    },
    
    // Content Management
    canManageCourses: {
      type: Boolean,
      default: false
    },
    canApproveCourses: {
      type: Boolean,
      default: false
    },
    canDeleteCourses: {
      type: Boolean,
      default: false
    },
    
    // Financial Management
    canViewFinancials: {
      type: Boolean,
      default: false
    },
    canProcessRefunds: {
      type: Boolean,
      default: false
    },
    canManagePayouts: {
      type: Boolean,
      default: false
    },
    
    // System Management
    canManageSettings: {
      type: Boolean,
      default: false
    },
    canViewAnalytics: {
      type: Boolean,
      default: false
    },
    canManageReports: {
      type: Boolean,
      default: false
    },
    
    // Support Management
    canHandleSupport: {
      type: Boolean,
      default: false
    },
    canEscalateIssues: {
      type: Boolean,
      default: false
    }
  },
  
  // Admin Statistics
  totalActions: {
    type: Number,
    default: 0
  },
  actionsThisMonth: {
    type: Number,
    default: 0
  },
  lastAction: {
    action: String,
    timestamp: Date,
    target: String
  },
  
  // Admin Activity Log
  activityLog: [{
    action: {
      type: String,
      required: true
    },
    target: {
      type: String,
      required: true
    },
    targetId: mongoose.Schema.Types.ObjectId,
    details: String,
    ipAddress: String,
    userAgent: String,
    timestamp: {
      type: Date,
      default: Date.now
    }
  }],
  
  // Support Tickets Handled
  supportTickets: [{
    ticketId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SupportTicket'
    },
    status: {
      type: String,
      enum: ['open', 'in_progress', 'resolved', 'closed'],
      default: 'open'
    },
    assignedAt: {
      type: Date,
      default: Date.now
    },
    resolvedAt: Date
  }],
  
  // Admin Performance Metrics
  performance: {
    ticketsResolved: {
      type: Number,
      default: 0
    },
    averageResolutionTime: {
      type: Number, // in hours
      default: 0
    },
    userSatisfaction: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    }
  },
  
  // Admin Schedule & Availability
  schedule: {
    workingDays: [{
      type: String,
      enum: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
    }],
    workingHours: {
      start: String,
      end: String
    },
    timezone: {
      type: String,
      default: 'UTC'
    },
    isOnCall: {
      type: Boolean,
      default: false
    }
  },
  
  // Admin Contact Information
  emergencyContact: {
    name: String,
    relationship: String,
    phone: String,
    email: String
  },
  
  // Account Status
  isEmailVerified: {
    type: Boolean,
    default: true // Admins are typically pre-verified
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
  
  // Admin Status
  adminStatus: {
    type: String,
    enum: ['active', 'inactive', 'suspended', 'on_leave'],
    default: 'active'
  },
  accessLevel: {
    type: String,
    enum: ['full', 'limited', 'readonly'],
    default: 'limited'
  },
  
  // Security Settings
  securitySettings: {
    twoFactorEnabled: {
      type: Boolean,
      default: false
    },
    twoFactorSecret: String,
    lastPasswordChange: {
      type: Date,
      default: Date.now
    },
    failedLoginAttempts: {
      type: Number,
      default: 0
    },
    accountLockedUntil: Date
  },
  
  // Notification Preferences
  notificationSettings: {
    emailNotifications: {
      type: Boolean,
      default: true
    },
    pushNotifications: {
      type: Boolean,
      default: true
    },
    systemAlerts: {
      type: Boolean,
      default: true
    },
    securityAlerts: {
      type: Boolean,
      default: true
    },
    supportAlerts: {
      type: Boolean,
      default: true
    }
  }
}, {
  timestamps: true
});

// Indexes for better query performance
adminSchema.index({ email: 1 });
adminSchema.index({ adminStatus: 1 });
adminSchema.index({ department: 1 });
adminSchema.index({ 'permissions.canManageStudents': 1 });
adminSchema.index({ 'permissions.canManageTeachers': 1 });

// Hash password before saving
adminSchema.pre('save', async function(next) {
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

// Compare password method
adminSchema.methods.comparePassword = async function(candidatePassword) {
  try {
    return await bcrypt.compare(candidatePassword, this.password);
  } catch (error) {
    throw new Error('Password comparison failed');
  }
};

// Generate JWT token
adminSchema.methods.generateAuthToken = function() {
  return jwt.sign(
    { 
      id: this._id, 
      email: this.email, 
      role: 'admin',
      permissions: this.permissions
    },
    process.env.JWT_SECRET,
    { 
      expiresIn: process.env.JWT_EXPIRE 
    }
  );
};

// Get admin profile (without sensitive data)
adminSchema.methods.getPublicProfile = function() {
  const adminObject = this.toObject();
  
  delete adminObject.password;
  delete adminObject.emailVerificationToken;
  delete adminObject.emailVerificationExpires;
  delete adminObject.passwordResetToken;
  delete adminObject.passwordResetExpires;
  delete adminObject.twoFactorSecret;
  delete adminObject.securitySettings;
  
  return adminObject;
};

// Generate password reset token
adminSchema.methods.getResetPasswordToken = function() {
  const resetToken = crypto.randomBytes(20).toString('hex');

  this.passwordResetToken = crypto
    .createHash('sha256')
    .update(resetToken)
    .digest('hex');

  this.passwordResetExpires = Date.now() + 10 * 60 * 1000; // 10 minutes

  return resetToken;
};

// Method to log admin action
adminSchema.methods.logAction = function(action, target, targetId, details, req) {
  this.activityLog.push({
    action,
    target,
    targetId,
    details,
    ipAddress: req ? req.ip : null,
    userAgent: req ? req.get('User-Agent') : null,
    timestamp: new Date()
  });
  
  this.totalActions += 1;
  this.actionsThisMonth += 1;
  this.lastAction = {
    action,
    timestamp: new Date(),
    target
  };
  
  return this.save();
};

// Method to check if admin has specific permission
adminSchema.methods.hasPermission = function(permission) {
  return this.permissions[permission] === true;
};

// Method to check if admin has any of the given permissions
adminSchema.methods.hasAnyPermission = function(permissions) {
  return permissions.some(permission => this.permissions[permission] === true);
};

// Method to check if admin has all of the given permissions
adminSchema.methods.hasAllPermissions = function(permissions) {
  return permissions.every(permission => this.permissions[permission] === true);
};

// Method to update performance metrics
adminSchema.methods.updatePerformance = function(ticketsResolved, resolutionTime, satisfaction) {
  if (ticketsResolved !== undefined) {
    this.performance.ticketsResolved += ticketsResolved;
  }
  
  if (resolutionTime !== undefined) {
    const currentAvg = this.performance.averageResolutionTime;
    const currentCount = this.performance.ticketsResolved;
    this.performance.averageResolutionTime = 
      ((currentAvg * currentCount) + resolutionTime) / (currentCount + 1);
  }
  
  if (satisfaction !== undefined) {
    this.performance.userSatisfaction = satisfaction;
  }
  
  return this.save();
};

// Virtual for full name with title
adminSchema.virtual('fullName').get(function() {
  return `${this.title} ${this.name}`;
});

// Virtual for permission count
adminSchema.virtual('permissionCount').get(function() {
  return Object.values(this.permissions).filter(Boolean).length;
});

// Virtual for activity level
adminSchema.virtual('activityLevel').get(function() {
  if (this.actionsThisMonth === 0) return 'inactive';
  if (this.actionsThisMonth < 10) return 'low';
  if (this.actionsThisMonth < 50) return 'medium';
  return 'high';
});

// Ensure virtual fields are serialized
adminSchema.set('toJSON', { virtuals: true });
adminSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Admin', adminSchema); 
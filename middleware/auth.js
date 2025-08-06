const jwt = require('jsonwebtoken');
const Student = require('../models/Student');
const Teacher = require('../models/Teacher');
const Admin = require('../models/Admin');

const getUserModel = (role) => {
  switch (role) {
    case 'student':
      return Student;
    case 'teacher':
      return Teacher;
    case 'admin':
      return Admin;
    default:
      throw new Error('Invalid user role');
  }
};

const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];

      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      const UserModel = getUserModel(decoded.role);

      const user = await UserModel.findById(decoded.id).select('-password');

      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'User not found'
        });
      }

      if (!user.isActive) {
        return res.status(401).json({
          success: false,
          message: 'Account is deactivated'
        });
      }

      if (decoded.role === 'teacher' && user.teacherStatus === 'suspended') {
        return res.status(401).json({
          success: false,
          message: 'Teacher account is suspended'
        });
      }

      if (decoded.role === 'admin' && user.adminStatus === 'suspended') {
        return res.status(401).json({
          success: false,
          message: 'Admin account is suspended'
        });
      }

      req.user = {
        ...user.toObject(),
        role: decoded.role,
        id: user._id
      };
      next();
    } catch (error) {
      console.error('Token verification error:', error.message);
      return res.status(401).json({
        success: false,
        message: 'Not authorized to access this route'
      });
    }
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized to access this route'
    });
  }
};

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to access this route'
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `User role ${req.user.role} is not authorized to access this route`
      });
    }

    next();
  };
};

const isTeacher = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized to access this route'
    });
  }

  if (req.user.role !== 'teacher' && req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Only teachers can access this route'
    });
  }

  next();
};

const isAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized to access this route'
    });
  }

  if (req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Only admins can access this route'
    });
  }

  next();
};

const isStudent = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized to access this route'
    });
  }

  if (req.user.role !== 'student') {
    return res.status(403).json({
      success: false,
      message: 'Only students can access this route'
    });
  }

  next();
};

const isOwner = (model) => {
  return async (req, res, next) => {
    try {
      const resource = await model.findById(req.params.id);
      
      if (!resource) {
        return res.status(404).json({
          success: false,
          message: 'Resource not found'
        });
      }

      if (req.user.role === 'admin') {
        req.resource = resource;
        return next();
      }

      const ownerField = resource.instructor ? 'instructor' : 'user';
      if (resource[ownerField].toString() !== req.user.id.toString()) {
        return res.status(403).json({
          success: false,
          message: 'Not authorized to access this resource'
        });
      }

      req.resource = resource;
      next();
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: 'Error checking resource ownership'
      });
    }
  };
};

const optionalAuth = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      
      const UserModel = getUserModel(decoded.role);
      const user = await UserModel.findById(decoded.id).select('-password');
      
      if (user && user.isActive) {
        req.user = {
          ...user.toObject(),
          role: decoded.role,
          id: user._id
        };
      }
    } catch (error) {
      console.log('Optional auth failed:', error.message);
    }
  }

  next();
};

const hasPermission = (permission) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to access this route'
      });
    }

    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Only admins can access this route'
      });
    }

    if (!req.user.permissions || !req.user.permissions[permission]) {
      return res.status(403).json({
        success: false,
        message: `Admin does not have permission: ${permission}`
      });
    }

    next();
  };
};

const isVerifiedTeacher = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized to access this route'
    });
  }

  if (req.user.role !== 'teacher' && req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Only teachers can access this route'
    });
  }

  if (req.user.role === 'teacher' && req.user.verificationStatus !== 'verified') {
    return res.status(403).json({
      success: false,
      message: 'Teacher account must be verified to access this route'
    });
  }

  next();
};

module.exports = {
  protect,
  authorize,
  isTeacher,
  isAdmin,
  isStudent,
  isOwner,
  optionalAuth,
  hasPermission,
  isVerifiedTeacher
}; 
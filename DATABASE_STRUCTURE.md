# Database Structure - Multi-Role Learning Platform

## Overview

This learning platform uses three separate database schemas for different user types:
- **Student** - For learners taking courses
- **Teacher** - For instructors creating and managing courses
- **Admin** - For platform administrators with various permissions

## Schema Details

### 1. Student Schema (`models/Student.js`)

#### Basic Information
- `name` - Student's full name
- `email` - Unique email address
- `password` - Hashed password
- `avatar` - Profile picture (Cloudinary)
- `bio` - Short biography

#### Student-Specific Information
- `dateOfBirth` - Student's birth date
- `phone` - Contact phone number
- `address` - Complete address (street, city, state, country, zipCode)
- `education` - Educational background (level, institution, fieldOfStudy, graduationYear)

#### Learning Preferences
- `interests` - Array of learning interests
- `learningGoals` - Array of learning objectives
- `preferredLanguage` - Preferred language for courses
- `timezone` - Student's timezone

#### Course Enrollment & Progress
- `enrolledCourses` - Array of enrolled courses with progress tracking
- `totalCoursesEnrolled` - Count of enrolled courses
- `totalCoursesCompleted` - Count of completed courses
- `totalLearningHours` - Total time spent learning
- `averageGrade` - Average grade across all courses

#### Certificates & Achievements
- `certificates` - Array of earned certificates
- `wishlist` - Array of courses in wishlist
- `favoriteInstructors` - Array of favorite teachers

#### Payment & Subscription
- `stripeCustomerId` - Stripe customer ID
- `subscription` - Subscription level (free, basic, premium)
- `paymentHistory` - Array of payment transactions

#### Account Status
- `studentStatus` - active, inactive, suspended
- `membershipLevel` - bronze, silver, gold, platinum

### 2. Teacher Schema (`models/Teacher.js`)

#### Basic Information
- `name` - Teacher's full name
- `email` - Unique email address
- `password` - Hashed password
- `avatar` - Profile picture (Cloudinary)
- `bio` - Detailed biography

#### Teacher-Specific Information
- `title` - Professional title (Mr., Mrs., Ms., Dr., Prof., Instructor)
- `phone` - Contact phone number
- `address` - Complete address

#### Professional Information
- `education` - Array of educational qualifications
- `certifications` - Array of professional certifications
- `expertise` - Array of teaching expertise areas
- `specializations` - Array of specializations
- `teachingExperience` - Years of teaching experience
- `languages` - Array of languages spoken with proficiency levels

#### Teaching Statistics
- `totalStudents` - Total number of students taught
- `totalCourses` - Total number of courses created
- `totalLessons` - Total number of lessons created
- `totalRevenue` - Total earnings from the platform
- `averageRating` - Average student rating
- `totalReviews` - Total number of reviews received

#### Course Management
- `courses` - Array of created courses
- `publishedCourses` - Count of published courses
- `draftCourses` - Count of draft courses

#### Earnings & Payments
- `stripeAccountId` - Stripe connected account ID
- `earnings` - Detailed earnings breakdown
- `payoutSchedule` - Weekly or monthly payouts
- `minimumPayout` - Minimum amount for payout

#### Teaching Schedule & Availability
- `availability` - Working hours and availability status
- `responseTime` - Average response time to students

#### Social Media & Links
- `socialLinks` - Website, LinkedIn, Twitter, YouTube, GitHub

#### Account Status
- `teacherStatus` - pending, active, suspended, inactive
- `verificationStatus` - unverified, pending, verified, rejected
- `verificationDocuments` - Array of uploaded verification documents

### 3. Admin Schema (`models/Admin.js`)

#### Basic Information
- `name` - Admin's full name
- `email` - Unique email address
- `password` - Hashed password
- `avatar` - Profile picture (Cloudinary)
- `bio` - Short biography

#### Admin-Specific Information
- `title` - Admin title (Super Admin, Admin, Moderator, Support)
- `phone` - Contact phone number
- `department` - Department assignment (general, content, support, finance, technical, marketing)

#### Admin Permissions & Roles
- `permissions` - Object with granular permissions:
  - User Management: `canManageStudents`, `canManageTeachers`, `canManageAdmins`
  - Content Management: `canManageCourses`, `canApproveCourses`, `canDeleteCourses`
  - Financial Management: `canViewFinancials`, `canProcessRefunds`, `canManagePayouts`
  - System Management: `canManageSettings`, `canViewAnalytics`, `canManageReports`
  - Support Management: `canHandleSupport`, `canEscalateIssues`

#### Admin Statistics
- `totalActions` - Total actions performed
- `actionsThisMonth` - Actions performed this month
- `lastAction` - Details of last action performed

#### Admin Activity Log
- `activityLog` - Array of all admin actions with timestamps

#### Support Tickets Handled
- `supportTickets` - Array of assigned support tickets

#### Admin Performance Metrics
- `performance` - Tickets resolved, average resolution time, user satisfaction

#### Admin Schedule & Availability
- `schedule` - Working days, hours, timezone, on-call status

#### Admin Contact Information
- `emergencyContact` - Emergency contact details

#### Account Status
- `adminStatus` - active, inactive, suspended, on_leave
- `accessLevel` - full, limited, readonly

#### Security Settings
- `securitySettings` - Two-factor authentication, password change history, failed login attempts

## Authentication System

### Unified Authentication Controller (`controllers/unifiedAuthController.js`)

The platform uses a unified authentication system that:
- Handles registration for all three user types
- Manages login with role-based authentication
- Provides role-specific profile management
- Supports password reset for all user types
- Allows students to upgrade to teacher accounts

### Key Features

1. **Role-Based Authentication**: Each user type has its own authentication flow
2. **Unified Login**: Single login endpoint that accepts role parameter
3. **Profile Management**: Role-specific profile updates
4. **Password Reset**: Works for all user types
5. **Account Upgrades**: Students can upgrade to teacher accounts

## API Endpoints

### Authentication Routes (`routes/unifiedAuth.js`)

#### Public Routes
- `POST /api/auth/register` - Register new user (student, teacher, or admin)
- `POST /api/auth/login` - Login with role specification
- `POST /api/auth/forgot-password` - Request password reset
- `PUT /api/auth/reset-password/:token` - Reset password
- `GET /api/auth/verify-email/:token` - Verify email address

#### Protected Routes
- `GET /api/auth/me` - Get current user profile
- `PUT /api/auth/me` - Update user profile
- `PUT /api/auth/change-password` - Change password
- `POST /api/auth/logout` - Logout user

#### Student-Specific Routes
- `POST /api/auth/upgrade-to-teacher` - Upgrade student to teacher

## Middleware Updates

### Authentication Middleware (`middleware/auth.js`)

Updated to support:
- **Multi-role authentication**: Works with Student, Teacher, and Admin models
- **Role-specific middleware**: `isStudent`, `isTeacher`, `isAdmin`
- **Permission-based access**: `hasPermission` for admin-specific permissions
- **Teacher verification**: `isVerifiedTeacher` for verified teachers only

## Benefits of This Structure

1. **Separation of Concerns**: Each user type has its own schema with specific fields
2. **Scalability**: Easy to add new fields specific to each role
3. **Performance**: Optimized queries for each user type
4. **Security**: Role-based access control with granular permissions
5. **Flexibility**: Easy to extend functionality for each role
6. **Maintainability**: Clear separation makes code easier to maintain

## Migration Notes

When migrating from the old single User model:
1. Create new collections for Student, Teacher, and Admin
2. Migrate existing user data based on their role
3. Update all references to use the new models
4. Update authentication middleware and controllers
5. Test all authentication flows thoroughly

## Future Enhancements

1. **Role Transitions**: Smooth transitions between roles
2. **Permission Inheritance**: Hierarchical permission system
3. **Audit Logging**: Comprehensive audit trails for admin actions
4. **Multi-tenancy**: Support for multiple organizations
5. **Advanced Analytics**: Role-specific analytics and reporting 
# 🌾 Meadow Agriculture LMS

A comprehensive Learning Management System (LMS) built for agricultural education, similar to Coursera or Udemy. Built with the MERN stack (MongoDB, Express.js, React.js, Node.js).

## 🚀 Features

### 🔐 Authentication & User Management
- **JWT-based authentication** with secure token management
- **Role-based access control**: Student, Instructor, Admin
- **User registration and login** with email validation
- **Password reset** functionality
- **Profile management** with avatar upload
- **Instructor upgrade** system

### 📚 Course Management
- **Complete CRUD operations** for courses
- **Video lesson management** with Cloudinary integration
- **Course categories**: Crop Management, Soil Science, Pest Control, etc.
- **Course levels**: Beginner, Intermediate, Advanced
- **Rich course content**: Requirements, Learning Outcomes, Tags
- **Course status management**: Draft, Published, Archived
- **Featured courses** system

### 🎓 Student Features
- **Course browsing** with advanced filtering and search
- **Course enrollment** system
- **Progress tracking** for each enrolled course
- **Review and rating** system
- **Course completion** certificates
- **Learning dashboard** with enrolled courses

### 👨‍🏫 Instructor Features
- **Course creation and management**
- **Video lesson upload** and organization
- **Student analytics** and progress tracking
- **Revenue tracking** and earnings
- **Instructor profile** with expertise and experience
- **Course performance** metrics

### 💰 Payment Integration
- **Stripe payment processing**
- **Secure payment flow**
- **Order management** and tracking
- **Revenue analytics** for instructors
- **Refund processing** system

### 🔧 Admin Dashboard
- **User management** across all roles
- **Course moderation** and approval
- **Payment monitoring** and analytics
- **System statistics** and reports
- **Content management** tools

## 🛠️ Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **Multer** - File upload handling
- **Cloudinary** - Media storage
- **Stripe** - Payment processing
- **Express Validator** - Input validation
- **Helmet** - Security middleware
- **CORS** - Cross-origin resource sharing

### Frontend (Coming Soon)
- **React.js** - Frontend framework
- **Tailwind CSS** - Styling
- **React Router** - Navigation
- **React Context API** - State management
- **Formik & Yup** - Form handling
- **Axios** - HTTP client

## 📁 Project Structure

```
meadow-agriculture-lms/
├── models/                 # Database models
│   ├── User.js            # User model with roles
│   ├── Course.js          # Course model with lessons
│   └── Order.js           # Order/payment model
├── controllers/            # Business logic
│   ├── authController.js   # Authentication logic
│   └── courseController.js # Course management
├── routes/                # API routes
│   ├── auth.js            # Authentication routes
│   ├── courses.js         # Course routes
│   ├── users.js           # User routes
│   ├── payments.js        # Payment routes
│   └── admin.js           # Admin routes
├── middleware/            # Custom middleware
│   ├── auth.js            # Authentication middleware
│   └── errorHandler.js    # Error handling
├── server.js              # Main server file
├── package.json           # Dependencies
└── env.example           # Environment variables template
```

## 🚀 Quick Start

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd meadow-agriculture-lms
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp env.example .env
   ```
   
   Update `.env` with your configuration:
   ```env
   NODE_ENV=development
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/meadow-agriculture-lms
   JWT_SECRET=your-super-secret-jwt-key
   JWT_EXPIRE=30d
   CLOUDINARY_CLOUD_NAME=your-cloudinary-cloud-name
   CLOUDINARY_API_KEY=your-cloudinary-api-key
   CLOUDINARY_API_SECRET=your-cloudinary-api-secret
   STRIPE_SECRET_KEY=your-stripe-secret-key
   STRIPE_PUBLISHABLE_KEY=your-stripe-publishable-key
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```

5. **Access the API**
   - Server: `http://localhost:5000`
   - Health check: `http://localhost:5000/api/health`

## 📡 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user profile
- `PUT /api/auth/me` - Update user profile
- `PUT /api/auth/change-password` - Change password
- `POST /api/auth/logout` - Logout user
- `POST /api/auth/forgot-password` - Request password reset
- `PUT /api/auth/reset-password/:token` - Reset password
- `POST /api/auth/upgrade-to-instructor` - Upgrade to instructor

### Courses
- `GET /api/courses` - Get all courses (with filtering)
- `GET /api/courses/featured` - Get featured courses
- `GET /api/courses/:id` - Get single course
- `POST /api/courses` - Create course (Instructor/Admin)
- `PUT /api/courses/:id` - Update course (Owner/Admin)
- `DELETE /api/courses/:id` - Delete course (Owner/Admin)
- `POST /api/courses/:id/enroll` - Enroll in course
- `PUT /api/courses/:id/progress` - Update progress
- `POST /api/courses/:id/reviews` - Add review

### Lessons (Instructor Only)
- `POST /api/courses/:id/lessons` - Add lesson
- `PUT /api/courses/:courseId/lessons/:lessonId` - Update lesson
- `DELETE /api/courses/:courseId/lessons/:lessonId` - Delete lesson

### Admin
- `GET /api/admin/dashboard` - Admin dashboard
- `GET /api/admin/users` - User management
- `GET /api/admin/courses` - Course management
- `GET /api/admin/orders` - Order management

## 🔐 Authentication

The API uses JWT (JSON Web Tokens) for authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

## 👥 User Roles

### Student
- Browse and search courses
- Enroll in courses
- Track progress
- Add reviews and ratings
- Access learning materials

### Instructor
- Create and manage courses
- Upload video lessons
- View student analytics
- Track earnings
- Manage course content

### Admin
- Manage all users
- Moderate courses
- Monitor payments
- View system analytics
- Manage platform settings

## 🎯 Course Features

### Course Structure
- **Title and Description** - Rich course information
- **Category and Level** - Organized learning paths
- **Pricing** - Flexible pricing with discounts
- **Requirements** - Prerequisites for students
- **Learning Outcomes** - What students will learn
- **Video Lessons** - Organized learning content
- **Resources** - Additional materials
- **Reviews and Ratings** - Student feedback

### Course Management
- **Draft/Published/Archived** status
- **Featured courses** for homepage
- **Student limits** and enrollment tracking
- **Progress tracking** for each student
- **Certificate generation** upon completion

## 💳 Payment Integration

### Stripe Integration
- Secure payment processing
- Multiple payment methods
- Automatic order creation
- Refund processing
- Revenue tracking

### Order Management
- Complete order history
- Payment status tracking
- Billing information
- Tax calculation
- Coupon support

## 🔧 Development

### Scripts
- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon
- `npm run client` - Start React frontend (coming soon)
- `npm run build` - Build for production

### Environment Variables
All configuration is managed through environment variables. See `env.example` for required variables.

### Database
The application uses MongoDB with Mongoose ODM. Models are designed with:
- Proper indexing for performance
- Validation and middleware
- Virtual fields for computed properties
- Relationship management

### Security Features
- JWT token authentication
- Password hashing with bcrypt
- Input validation with express-validator
- Rate limiting
- CORS configuration
- Helmet security headers
- Error handling middleware

## 🚀 Deployment

### Backend Deployment
1. Set up environment variables
2. Configure MongoDB connection
3. Set up Cloudinary for media storage
4. Configure Stripe for payments
5. Deploy to your preferred platform (Heroku, Vercel, etc.)

### Frontend Deployment (Coming Soon)
1. Build the React application
2. Configure API endpoints
3. Deploy to static hosting (Vercel, Netlify, etc.)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Contact the development team
- Check the documentation

## 🎉 Acknowledgments

- Built with the MERN stack
- Inspired by modern LMS platforms
- Designed for agricultural education
- Focused on user experience and scalability

---

**Meadow Agriculture LMS** - Empowering agricultural education through technology 🌾 #   l m s  
 
# 🚀 Meadow Agriculture LMS - Setup Guide

## ✅ What's Already Done

1. **Project Structure** - Complete backend structure with models, controllers, routes
2. **Environment Variables** - `.env` file created with template values
3. **Basic Server** - Test server running on port 5000

## 📋 Manual Setup Steps

### 1. Install Dependencies

Due to npm installation issues, please run these commands manually:

```bash
# Clean npm cache
npm cache clean --force

# Install dependencies one by one
npm install express
npm install mongoose
npm install bcryptjs
npm install jsonwebtoken
npm install cors
npm install dotenv
npm install multer
npm install cloudinary
npm install stripe
npm install express-rate-limit
npm install helmet
npm install express-validator
npm install nodemailer
npm install compression
npm install nodemon --save-dev
```

### 2. Update Environment Variables

Edit the `.env` file with your actual credentials:

```env
# Server Configuration
NODE_ENV=development
PORT=5000

# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/meadow-agriculture-lms
# OR for MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/database

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRE=30d

# Cloudinary Configuration (for file uploads)
CLOUDINARY_CLOUD_NAME=your-cloudinary-cloud-name
CLOUDINARY_API_KEY=your-cloudinary-api-key
CLOUDINARY_API_SECRET=your-cloudinary-api-secret

# Stripe Configuration (for payments)
STRIPE_SECRET_KEY=your-stripe-secret-key
STRIPE_PUBLISHABLE_KEY=your-stripe-publishable-key

# Email Configuration (for password reset)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-email-password

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:3000
```

### 3. Set Up MongoDB

#### Option A: Local MongoDB
1. Install MongoDB Community Server
2. Start MongoDB service
3. Create database: `meadow-agriculture-lms`

#### Option B: MongoDB Atlas (Recommended)
1. Create account at [MongoDB Atlas](https://cloud.mongodb.com)
2. Create a new cluster
3. Get your connection string
4. Update `MONGODB_URI` in `.env`

### 4. Set Up Cloudinary (for file uploads)
1. Create account at [Cloudinary](https://cloudinary.com)
2. Get your cloud name, API key, and API secret
3. Update the Cloudinary variables in `.env`

### 5. Set Up Stripe (for payments)
1. Create account at [Stripe](https://stripe.com)
2. Get your publishable and secret keys
3. Update the Stripe variables in `.env`

### 6. Start the Server

```bash
# Development mode (with auto-restart)
npm run dev

# Production mode
npm start
```

## 🧪 Test the API

Once dependencies are installed, test these endpoints:

### Health Check
```bash
curl http://localhost:5000/api/health
```

### Register User
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "password123",
    "role": "student"
  }'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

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
├── test-server.js         # Basic test server
├── setup-env.js           # Environment setup script
├── package.json           # Dependencies
├── .env                   # Environment variables
├── env.example           # Environment template
└── README.md             # Project documentation
```

## 🔧 Troubleshooting

### npm install issues
- Try: `npm cache clean --force`
- Try: `npm install --legacy-peer-deps`
- Try: Install dependencies one by one

### MongoDB connection issues
- Check if MongoDB is running
- Verify connection string format
- Check network connectivity (for Atlas)

### Port already in use
- Change PORT in `.env` file
- Kill process using the port: `netstat -ano | findstr :5000`

## 🚀 Next Steps

1. **Install dependencies** using the commands above
2. **Update environment variables** with your credentials
3. **Start the server**: `npm run dev`
4. **Test the API** using Postman or curl
5. **Build the React frontend** (coming next)

## 📞 Support

If you encounter issues:
1. Check the error logs
2. Verify all environment variables are set
3. Ensure MongoDB is running
4. Check network connectivity for external services

---

**Meadow Agriculture LMS** - Ready for development! 🌾 
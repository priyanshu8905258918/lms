# Database Setup Guide - Meadow Agriculture LMS

## Prerequisites

1. **MongoDB Community Server** - Download and install from [MongoDB Download Center](https://www.mongodb.com/try/download/community)
2. **MongoDB Compass** - Download and install from [MongoDB Compass](https://www.mongodb.com/try/download/compass)
3. **Node.js** - Version 14 or higher
4. **npm** - Comes with Node.js

## Step 1: Install MongoDB Community Server

### Windows:
1. Download MongoDB Community Server from the official website
2. Run the installer and follow the setup wizard
3. Choose "Complete" installation
4. Install MongoDB Compass when prompted
5. MongoDB will be installed as a Windows service and start automatically

### macOS:
```bash
# Using Homebrew
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb/brew/mongodb-community
```

### Linux (Ubuntu):
```bash
# Import MongoDB public GPG key
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -

# Create list file for MongoDB
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list

# Update package database
sudo apt-get update

# Install MongoDB
sudo apt-get install -y mongodb-org

# Start MongoDB
sudo systemctl start mongod
sudo systemctl enable mongod
```

## Step 2: Verify MongoDB Installation

### Check if MongoDB is running:
```bash
# Windows (in Command Prompt as Administrator)
net start MongoDB

# macOS/Linux
sudo systemctl status mongod
# or
brew services list | grep mongodb
```

### Test MongoDB connection:
```bash
# Connect to MongoDB shell
mongosh
# or for older versions
mongo

# You should see the MongoDB shell prompt
```

## Step 3: Setup Project Database

### 1. Create Environment File
```bash
# Run the setup script to create .env file
npm run setup-env
```

This will create a `.env` file with the following configuration:
```
MONGODB_URI=mongodb://localhost:27017/meadow-agriculture-lms
```

### 2. Setup Database with Sample Data
```bash
# Run the complete setup (creates .env and populates database)
npm run setup

# Or run database setup separately
npm run setup-db
```

This will:
- Connect to MongoDB
- Create the database `meadow-agriculture-lms`
- Create collections: `students`, `teachers`, `admins`
- Insert sample data for testing

## Step 4: Connect MongoDB Compass

### 1. Open MongoDB Compass

### 2. Connect to Local MongoDB
- **Connection String**: `mongodb://localhost:27017`
- Click "Connect"

### 3. Navigate to Your Database
- You should see the `meadow-agriculture-lms` database
- Click on it to explore the collections

### 4. Explore Collections
You'll find these collections:
- **students** - Student user data
- **teachers** - Teacher user data  
- **admins** - Admin user data
- **courses** - Course data (when created)
- **orders** - Order data (when created)

## Step 5: Test the API

### 1. Start the Server
```bash
npm start
# or for development with auto-restart
npm run dev
```

### 2. Test Health Check
```bash
curl http://localhost:5000/api/health
# or visit in browser: http://localhost:5000/api/health
```

Expected response:
```json
{
  "status": "OK",
  "message": "Meadow Agriculture LMS API is running",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "database": "Connected"
}
```

### 3. Test Authentication

#### Register a new student:
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Student",
    "email": "test@example.com",
    "password": "password123",
    "role": "student"
  }'
```

#### Login:
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@meadowlms.com",
    "password": "admin123456",
    "role": "admin"
  }'
```

## Sample Data Created

The setup script creates the following sample users:

### Admin User:
- **Email**: `admin@meadowlms.com`
- **Password**: `admin123456`
- **Role**: Super Admin with full permissions

### Teacher User:
- **Email**: `teacher@meadowlms.com`
- **Password**: `teacher123456`
- **Role**: Verified teacher with expertise in agriculture

### Student Users:
- **Email**: `student1@meadowlms.com` (Password: `student123456`)
- **Email**: `student2@meadowlms.com` (Password: `student123456`)
- **Email**: `student3@meadowlms.com` (Password: `student123456`)

## Database Schema Overview

### Students Collection
```javascript
{
  name: String,
  email: String,
  password: String (hashed),
  avatar: Object,
  bio: String,
  dateOfBirth: Date,
  phone: String,
  address: Object,
  education: Object,
  interests: [String],
  learningGoals: [String],
  enrolledCourses: [Object],
  certificates: [Object],
  wishlist: [ObjectId],
  stripeCustomerId: String,
  subscription: String,
  studentStatus: String,
  membershipLevel: String
}
```

### Teachers Collection
```javascript
{
  name: String,
  email: String,
  password: String (hashed),
  avatar: Object,
  bio: String,
  title: String,
  phone: String,
  address: Object,
  education: [Object],
  certifications: [Object],
  expertise: [String],
  specializations: [String],
  teachingExperience: Object,
  languages: [Object],
  totalStudents: Number,
  totalCourses: Number,
  totalRevenue: Number,
  averageRating: Number,
  courses: [ObjectId],
  stripeAccountId: String,
  earnings: Object,
  teacherStatus: String,
  verificationStatus: String
}
```

### Admins Collection
```javascript
{
  name: String,
  email: String,
  password: String (hashed),
  avatar: Object,
  bio: String,
  title: String,
  phone: String,
  department: String,
  permissions: Object,
  totalActions: Number,
  actionsThisMonth: Number,
  activityLog: [Object],
  supportTickets: [Object],
  performance: Object,
  schedule: Object,
  adminStatus: String,
  accessLevel: String,
  securitySettings: Object
}
```

## Troubleshooting

### MongoDB Connection Issues

1. **MongoDB not running**:
   ```bash
   # Windows
   net start MongoDB
   
   # macOS
   brew services start mongodb/brew/mongodb-community
   
   # Linux
   sudo systemctl start mongod
   ```

2. **Port 27017 in use**:
   ```bash
   # Check what's using the port
   netstat -ano | findstr :27017
   
   # Kill the process if needed
   taskkill /PID <PID> /F
   ```

3. **Permission issues**:
   - Run Command Prompt/Terminal as Administrator
   - Check MongoDB service permissions

### Database Setup Issues

1. **Environment file not created**:
   ```bash
   npm run setup-env
   ```

2. **Sample data not created**:
   ```bash
   npm run setup-db
   ```

3. **Connection string issues**:
   - Verify MongoDB is running
   - Check the connection string in `.env`
   - Ensure no firewall blocking port 27017

## Next Steps

1. **Test all API endpoints** using the sample users
2. **Explore the database** in MongoDB Compass
3. **Create your own users** through the API
4. **Implement frontend** to interact with the API
5. **Add more features** like course creation, payments, etc.

## Useful Commands

```bash
# Start the server
npm start

# Start in development mode
npm run dev

# Setup everything (env + database)
npm run setup

# Setup only environment file
npm run setup-env

# Setup only database
npm run setup-db

# Check MongoDB status
mongosh --eval "db.runCommand('ping')"
```

## MongoDB Compass Tips

1. **View Documents**: Click on any collection to see documents
2. **Filter Data**: Use the filter bar to search for specific data
3. **Export Data**: Right-click on collections to export data
4. **Create Indexes**: Use the Indexes tab to create database indexes
5. **Monitor Performance**: Use the Performance tab to monitor queries

Your database is now ready for development! 
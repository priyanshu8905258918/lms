# 🔧 Fix Dependency Installation Issues

## 🚨 Current Issue
The npm installation is failing because of a Node.js PATH issue in Windows. The system can't find the `node` command during npm's post-install scripts.

## ✅ What's Working
- ✅ Node.js is installed and working
- ✅ Basic server is running on port 5000
- ✅ Simple API endpoints are functional

## 🛠️ Solutions (Try in Order)

### **Solution 1: Fix PATH Environment Variable**

1. **Open System Properties:**
   - Press `Windows + R`
   - Type `sysdm.cpl` and press Enter
   - Click **"Advanced"** tab
   - Click **"Environment Variables"**

2. **Edit System PATH:**
   - In **"System Variables"** (bottom section), find **"Path"**
   - Select **"Path"** and click **"Edit"**
   - Click **"New"** and add: `C:\Program Files\nodejs\`
   - Click **"OK"** on all windows

3. **Restart Your Computer** (important!)

4. **Test in new terminal:**
   ```bash
   node -v
   npm -v
   ```

### **Solution 2: Use PowerShell as Administrator**

1. **Open PowerShell as Administrator**
2. **Run these commands:**
   ```powershell
   # Set PATH for current session
   $env:Path += ";C:\Program Files\nodejs\"
   
   # Test
   node -v
   npm -v
   
   # Install dependencies
   npm install express mongoose bcryptjs jsonwebtoken cors dotenv multer cloudinary stripe express-rate-limit helmet express-validator nodemailer compression
   npm install nodemon --save-dev
   ```

### **Solution 3: Manual Installation (Workaround)**

If the above doesn't work, install dependencies one by one:

```bash
# Use full path to npm
& "C:\Program Files\nodejs\npm.cmd" install express
& "C:\Program Files\nodejs\npm.cmd" install mongoose
& "C:\Program Files\nodejs\npm.cmd" install bcryptjs
& "C:\Program Files\nodejs\npm.cmd" install jsonwebtoken
& "C:\Program Files\nodejs\npm.cmd" install cors
& "C:\Program Files\nodejs\npm.cmd" install dotenv
& "C:\Program Files\nodejs\npm.cmd" install multer
& "C:\Program Files\nodejs\npm.cmd" install cloudinary
& "C:\Program Files\nodejs\npm.cmd" install stripe
& "C:\Program Files\nodejs\npm.cmd" install express-rate-limit
& "C:\Program Files\nodejs\npm.cmd" install helmet
& "C:\Program Files\nodejs\npm.cmd" install express-validator
& "C:\Program Files\nodejs\npm.cmd" install nodemailer
& "C:\Program Files\nodejs\npm.cmd" install compression
& "C:\Program Files\nodejs\npm.cmd" install nodemon --save-dev
```

### **Solution 4: Alternative Package Manager**

Try using Yarn instead of npm:

```bash
# Install Yarn globally
& "C:\Program Files\nodejs\npm.cmd" install -g yarn

# Install dependencies with Yarn
yarn add express mongoose bcryptjs jsonwebtoken cors dotenv multer cloudinary stripe express-rate-limit helmet express-validator nodemailer compression
yarn add nodemon --dev
```

## 🧪 Test Your Setup

### **Current Working Server**
Your simple server is running at: `http://localhost:5000`

**Test these endpoints:**
- `GET http://localhost:5000/api/health`
- `POST http://localhost:5000/api/auth/register`
- `POST http://localhost:5000/api/auth/login`
- `GET http://localhost:5000/api/users`

### **After Installing Dependencies**
Once dependencies are installed, you can start the full server:

```bash
# Start the full LMS server
& "C:\Program Files\nodejs\node.exe" server.js

# Or with nodemon for development
& "C:\Program Files\nodejs\node.exe" node_modules/.bin/nodemon server.js
```

## 📋 Environment Variables Setup

Update your `.env` file with these values:

```env
# Server Configuration
NODE_ENV=development
PORT=5000

# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/meadow-agriculture-lms

# JWT Configuration
JWT_SECRET=meadow-agriculture-super-secret-jwt-key-2024
JWT_EXPIRE=30d

# Cloudinary Configuration
CLOUDINARY_CLOUD_NAME=your-cloudinary-cloud-name
CLOUDINARY_API_KEY=your-cloudinary-api-key
CLOUDINARY_API_SECRET=your-cloudinary-api-secret

# Stripe Configuration
STRIPE_SECRET_KEY=your-stripe-secret-key
STRIPE_PUBLISHABLE_KEY=your-stripe-publishable-key

# Email Configuration
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-email-password

# Frontend URL
FRONTEND_URL=http://localhost:3000
```

## 🚀 Next Steps

1. **Try Solution 1** (fix PATH) - this is the best long-term solution
2. **If that doesn't work, try Solution 2** (PowerShell as Admin)
3. **If still having issues, try Solution 3** (manual installation)
4. **Update your `.env` file** with your actual credentials
5. **Start the full server** once dependencies are installed

## 📞 Need Help?

If you're still having issues:
1. Try restarting your computer after fixing PATH
2. Try running PowerShell as Administrator
3. Copy any error messages here for help

---

**Your Meadow Agriculture LMS is ready to go once dependencies are installed! 🌾** 
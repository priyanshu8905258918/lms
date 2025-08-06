const fs = require('fs');
const path = require('path');

const envContent = `# Server Configuration
NODE_ENV=development
PORT=5000

# MongoDB Configuration (Local MongoDB)
MONGODB_URI=mongodb://localhost:27017/meadow-agriculture-lms

# JWT Configuration
JWT_SECRET=meadow-agriculture-lms-super-secret-jwt-key-2024
JWT_EXPIRE=30d

# Cloudinary Configuration (Placeholder - add your own)
CLOUDINARY_CLOUD_NAME=your-cloudinary-cloud-name
CLOUDINARY_API_KEY=your-cloudinary-api-key
CLOUDINARY_API_SECRET=your-cloudinary-api-secret

# Stripe Configuration (Placeholder - add your own)
STRIPE_SECRET_KEY=your-stripe-secret-key
STRIPE_PUBLISHABLE_KEY=your-stripe-publishable-key

# Email Configuration (Placeholder - add your own)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-email-password

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:3000
`;

const envPath = path.join(__dirname, '..', '.env');

try {
  if (fs.existsSync(envPath)) {
    console.log('.env file already exists. Skipping creation.');
  } else {
    fs.writeFileSync(envPath, envContent);
    console.log('.env file created successfully!');
    console.log('Location:', envPath);
  }
} catch (error) {
  console.error('Error creating .env file:', error.message);
} 
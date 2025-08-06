const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const Student = require('../models/Student');
const Teacher = require('../models/Teacher');
const Admin = require('../models/Admin');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    console.log(`Database: ${conn.connection.name}`);
    return conn;
  } catch (error) {
    console.error('MongoDB connection error:', error.message);
    process.exit(1);
  }
};

const createSampleAdmin = async () => {
  try {
    const adminExists = await Admin.findOne({ email: 'admin@meadowlms.com' });
    if (adminExists) {
      console.log('Sample admin already exists');
      return adminExists;
    }

    const admin = await Admin.create({
      name: 'Super Admin',
      email: 'admin@meadowlms.com',
      password: 'admin123456',
      title: 'Super Admin',
      department: 'general',
      permissions: {
        canManageStudents: true,
        canManageTeachers: true,
        canManageAdmins: true,
        canManageCourses: true,
        canApproveCourses: true,
        canDeleteCourses: true,
        canViewFinancials: true,
        canProcessRefunds: true,
        canManagePayouts: true,
        canManageSettings: true,
        canViewAnalytics: true,
        canManageReports: true,
        canHandleSupport: true,
        canEscalateIssues: true
      },
      adminStatus: 'active',
      accessLevel: 'full',
      isEmailVerified: true
    });

    console.log('Sample admin created:', admin.email);
    return admin;
  } catch (error) {
    console.error('Error creating sample admin:', error.message);
  }
};

const createSampleTeacher = async () => {
  try {
    const teacherExists = await Teacher.findOne({ email: 'teacher@meadowlms.com' });
    if (teacherExists) {
      console.log('Sample teacher already exists');
      return teacherExists;
    }

    const teacher = await Teacher.create({
      name: 'Dr. Sarah Johnson',
      email: 'teacher@meadowlms.com',
      password: 'teacher123456',
      title: 'Dr.',
      bio: 'Experienced agricultural educator with 10+ years of teaching experience. Specialized in sustainable farming practices and crop management.',
      expertise: ['Sustainable Agriculture', 'Crop Management', 'Soil Science'],
      specializations: ['Organic Farming', 'Hydroponics', 'Precision Agriculture'],
      teachingExperience: {
        years: 10,
        description: 'Teaching sustainable agriculture and crop management'
      },
      education: [{
        degree: 'Ph.D. in Agricultural Sciences',
        institution: 'University of Agriculture',
        fieldOfStudy: 'Agricultural Sciences',
        graduationYear: 2015,
        isVerified: true
      }],
      certifications: [{
        name: 'Certified Organic Farmer',
        issuingOrganization: 'Organic Certification Board',
        issueDate: new Date('2020-01-01'),
        certificateId: 'ORG-2020-001',
        isVerified: true
      }],
      languages: [{
        language: 'English',
        proficiency: 'native'
      }, {
        language: 'Spanish',
        proficiency: 'fluent'
      }],
      teacherStatus: 'active',
      verificationStatus: 'verified',
      isEmailVerified: true
    });

    console.log('Sample teacher created:', teacher.email);
    return teacher;
  } catch (error) {
    console.error('Error creating sample teacher:', error.message);
  }
};

const createSampleStudents = async () => {
  try {
    const students = [
      {
        name: 'John Smith',
        email: 'student1@meadowlms.com',
        password: 'student123456',
        bio: 'Passionate about learning sustainable farming practices.',
        interests: ['Organic Farming', 'Hydroponics', 'Crop Rotation'],
        learningGoals: ['Master sustainable farming', 'Learn crop management', 'Understand soil health'],
        education: {
          level: 'bachelor',
          institution: 'State University',
          fieldOfStudy: 'Environmental Science',
          graduationYear: 2022
        },
        studentStatus: 'active',
        membershipLevel: 'silver',
        isEmailVerified: true
      },
      {
        name: 'Maria Garcia',
        email: 'student2@meadowlms.com',
        password: 'student123456',
        bio: 'New to agriculture, excited to learn from experts.',
        interests: ['Urban Farming', 'Vertical Gardening', 'Composting'],
        learningGoals: ['Start urban garden', 'Learn composting', 'Grow organic vegetables'],
        education: {
          level: 'high_school',
          institution: 'Local High School',
          fieldOfStudy: 'General Studies',
          graduationYear: 2023
        },
        studentStatus: 'active',
        membershipLevel: 'bronze',
        isEmailVerified: true
      },
      {
        name: 'David Chen',
        email: 'student3@meadowlms.com',
        password: 'student123456',
        bio: 'Experienced farmer looking to modernize practices.',
        interests: ['Precision Agriculture', 'Smart Farming', 'Technology in Agriculture'],
        learningGoals: ['Implement precision agriculture', 'Learn smart farming', 'Adopt new technologies'],
        education: {
          level: 'master',
          institution: 'Agricultural University',
          fieldOfStudy: 'Agricultural Engineering',
          graduationYear: 2020
        },
        studentStatus: 'active',
        membershipLevel: 'gold',
        isEmailVerified: true
      }
    ];

    const createdStudents = [];
    for (const studentData of students) {
      const studentExists = await Student.findOne({ email: studentData.email });
      if (studentExists) {
        console.log(`Sample student already exists: ${studentData.email}`);
        createdStudents.push(studentExists);
        continue;
      }

      const student = await Student.create(studentData);
      console.log(`Sample student created: ${student.email}`);
      createdStudents.push(student);
    }

    return createdStudents;
  } catch (error) {
    console.error('Error creating sample students:', error.message);
  }
};

const setupDatabase = async () => {
  try {
    console.log('Starting database setup...');
    
    await connectDB();
    
    console.log('Creating sample data...');
    
    const admin = await createSampleAdmin();
    const teacher = await createSampleTeacher();
    const students = await createSampleStudents();
    
    console.log('Database setup completed successfully!');
    console.log('Sample Data Created:');
    console.log(`Admin: ${admin.email} (Password: admin123456)`);
    console.log(`Teacher: ${teacher.email} (Password: teacher123456)`);
    console.log(`Students: ${students.length} students created`);
    
    console.log('MongoDB Compass Connection:');
    console.log(`URL: ${process.env.MONGODB_URI}`);
    console.log('Collections: students, teachers, admins, courses, orders');
    
    console.log('Test the API:');
    console.log('1. Start the server: npm start');
    console.log('2. Test health check: GET http://localhost:5000/api/health');
    console.log('3. Test login: POST http://localhost:5000/api/auth/login');
    
    process.exit(0);
  } catch (error) {
    console.error('Database setup failed:', error.message);
    process.exit(1);
  }
};

if (require.main === module) {
  setupDatabase();
}

module.exports = setupDatabase; 
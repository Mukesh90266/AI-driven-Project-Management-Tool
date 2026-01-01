const mongoose = require('mongoose');
require('dotenv').config();

async function startServer() {
  console.log('🚀 Starting AI Project Management Backend...');
  
  try {
    // Try to connect to MongoDB
    console.log('🔄 Connecting to database...');
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ai-project-management', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ Database connected successfully!');
  } catch (error) {
    console.log('⚠️  Database connection failed, but continuing...');
    console.log('💡 For full functionality, please set up MongoDB:');
    console.log('   1. Install MongoDB locally, or');
    console.log('   2. Use MongoDB Atlas (cloud), or');
    console.log('   3. Use Docker: docker run -d -p 27017:27017 mongo:7.0');
    console.log('');
  }
  
  // Start the Express server
  require('./server.js');
}

startServer();
const mongoose = require('mongoose');
require('dotenv').config();

async function testAtlasConnection() {
  try {
    console.log('🔄 Testing MongoDB Atlas connection...');
    console.log('Connection URI:', process.env.MONGODB_URI?.replace(/\/\/.*@/, '//***:***@'));
    
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    
    console.log('✅ MongoDB Atlas connected successfully!');
    console.log('📊 Database name:', mongoose.connection.db.databaseName);
    console.log('🌐 Host:', mongoose.connection.host);
    
    // Test creating a simple document
    const testSchema = new mongoose.Schema({ 
      test: String,
      timestamp: { type: Date, default: Date.now }
    });
    const TestModel = mongoose.model('ConnectionTest', testSchema);
    
    const testDoc = new TestModel({ test: 'Atlas connection test successful' });
    await testDoc.save();
    console.log('✅ Test document created successfully!');
    
    // Clean up test document
    await TestModel.deleteOne({ _id: testDoc._id });
    console.log('🧹 Test document cleaned up');
    
    await mongoose.connection.close();
    console.log('✅ Atlas connection test completed successfully!');
    console.log('🚀 Your database is ready to use!');
    
  } catch (error) {
    console.error('❌ MongoDB Atlas connection failed:');
    console.error('Error:', error.message);
    
    if (error.message.includes('authentication failed')) {
      console.log('\n💡 Authentication tips:');
      console.log('1. Check username and password in connection string');
      console.log('2. Verify database user permissions in Atlas');
      console.log('3. Make sure password special characters are URL encoded');
      console.log('   @ should be %40, # should be %23, etc.');
    }
    
    if (error.message.includes('ENOTFOUND')) {
      console.log('\n💡 Network tips:');
      console.log('1. Check your internet connection');
      console.log('2. Verify cluster name in connection string');
      console.log('3. Check IP whitelist in MongoDB Atlas');
    }
    
    process.exit(1);
  }
}

testAtlasConnection();
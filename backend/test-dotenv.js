console.log('Testing dotenv loading...');
console.log('Current working directory:', process.cwd());
console.log('__dirname:', __dirname);

// Try loading dotenv with explicit path
const path = require('path');
const dotenv = require('dotenv');

const envPath = path.join(__dirname, '.env');
console.log('Looking for .env at:', envPath);

const fs = require('fs');
if (fs.existsSync(envPath)) {
  console.log('✅ .env file exists');
  const envContent = fs.readFileSync(envPath, 'utf8');
  console.log('📄 .env file content length:', envContent.length);
  console.log('📄 First 100 characters:', envContent.substring(0, 100));
} else {
  console.log('❌ .env file not found');
}

// Load with explicit path
const result = dotenv.config({ path: envPath });
if (result.error) {
  console.log('❌ Error loading .env:', result.error);
} else {
  console.log('✅ .env loaded successfully');
}

console.log('Environment variables after loading:');
console.log('MONGODB_URI:', process.env.MONGODB_URI ? 'LOADED' : 'NOT LOADED');
console.log('PORT:', process.env.PORT);
console.log('NODE_ENV:', process.env.NODE_ENV);
// Test script to check if users endpoint is working
// Open browser console and paste this after logging in

console.log('🔍 Testing Users Endpoint...');

// Get the token from localStorage
const token = localStorage.getItem('token');
console.log('Token exists:', !!token);

if (!token) {
  console.error('❌ No authentication token found. Please login first.');
} else {
  // Test the users endpoint
  fetch('/api/users', {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  })
  .then(response => {
    console.log('Response status:', response.status);
    console.log('Response ok:', response.ok);
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    return response.json();
  })
  .then(data => {
    console.log('✅ Users endpoint working!');
    console.log('Response data:', data);
    console.log('Number of users:', data.users?.length || 0);
    
    if (data.users && data.users.length > 0) {
      console.log('👥 Available users:');
      data.users.forEach((user, index) => {
        console.log(`  ${index + 1}. ${user.name} (${user.email}) - Role: ${user.role}`);
      });
    } else {
      console.log('⚠️ No users found in response');
    }
  })
  .catch(error => {
    console.error('❌ Users endpoint failed:', error);
    
    if (error.message.includes('401')) {
      console.log('💡 Authentication issue - try logging out and back in');
    } else if (error.message.includes('403')) {
      console.log('💡 Permission issue - check user role');
    } else {
      console.log('💡 Network or server issue');
    }
  });
}

console.log('🎯 Test complete! Check the output above.');
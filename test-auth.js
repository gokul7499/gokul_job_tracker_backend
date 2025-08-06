const axios = require('axios');

const BASE_URL = 'http://localhost:5000/api';

// Test user data
const testUser = {
  name: 'Test User',
  email: 'test@example.com',
  password: '123456'
};

async function testAuth() {
  try {
    console.log('🧪 Testing Authentication...\n');

    // 1. Register user
    console.log('1. Registering user...');
    const registerResponse = await axios.post(`${BASE_URL}/auth/register`, testUser);
    console.log('✅ Registration successful:', registerResponse.data);
    const token = registerResponse.data.token;
    console.log('🔑 Token received:', token.substring(0, 20) + '...\n');

    // 2. Test protected route with token
    console.log('2. Testing protected route...');
    const jobsResponse = await axios.get(`${BASE_URL}/jobs`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    console.log('✅ Protected route successful:', jobsResponse.data);

    // 3. Test without token (should fail)
    console.log('\n3. Testing without token (should fail)...');
    try {
      await axios.get(`${BASE_URL}/jobs`);
    } catch (error) {
      console.log('✅ Correctly failed without token:', error.response.data);
    }

    console.log('\n🎉 All tests completed successfully!');
    console.log('\n📋 Use this token in Postman:');
    console.log(`Authorization: Bearer ${token}`);

  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message);
  }
}

// Run the test
testAuth(); 
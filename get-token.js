const axios = require('axios');

const BASE_URL = 'http://localhost:5000/api';

async function getToken() {
  try {
    console.log('🔑 Getting Bearer Token...\n');

    // Register a new user
    const userData = {
      name: 'Test User',
      email: 'test@example.com',
      password: '123456'
    };

    console.log('📝 Registering user...');
    const response = await axios.post(`${BASE_URL}/auth/register`, userData);
    
    const token = response.data.token;
    
    console.log('✅ Registration successful!');
    console.log('👤 User:', response.data.name);
    console.log('📧 Email:', response.data.email);
    console.log('\n🔑 YOUR BEARER TOKEN:');
    console.log('='.repeat(50));
    console.log(token);
    console.log('='.repeat(50));
    
    console.log('\n📋 Use this in Postman:');
    console.log('Authorization: Bearer ' + token);
    
    console.log('\n🧪 Testing the token...');
    
    // Test the token
    const testResponse = await axios.get(`${BASE_URL}/jobs`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    console.log('✅ Token works! Jobs response:', testResponse.data);
    
  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);
  }
}

getToken(); 
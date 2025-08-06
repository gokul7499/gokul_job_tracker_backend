const axios = require('axios');

const BASE_URL = 'http://localhost:5000/api';

async function login() {
  try {
    console.log('🔑 Login to get Bearer Token...\n');

    // Login credentials
    const loginData = {
      email: 'test@example.com',
      password: '123456'
    };

    console.log('🔐 Logging in...');
    const response = await axios.post(`${BASE_URL}/auth/login`, loginData);
    
    const token = response.data.token;
    
    console.log('✅ Login successful!');
    console.log('👤 User:', response.data.name);
    console.log('📧 Email:', response.data.email);
    console.log('\n🔑 YOUR BEARER TOKEN:');
    console.log('='.repeat(50));
    console.log(token);
    console.log('='.repeat(50));
    
    console.log('\n📋 Use this in Postman:');
    console.log('Authorization: Bearer ' + token);
    
  } catch (error) {
    console.error('❌ Login failed:', error.response?.data || error.message);
    console.log('\n💡 Try running: node get-token.js to register a new user first');
  }
}

login(); 
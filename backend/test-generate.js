const axios = require('axios');

async function testEndpoint() {
  try {
    const randomEmail = `test_${Date.now()}@test.com`;
    // 1. Register a user to get a token
    console.log('Registering user...', randomEmail);
    const regRes = await axios.post('http://localhost:5000/api/auth/register', {
        name: "Test User",
        email: randomEmail,
        password: "password123",
        role: "student"
    });
    
    const token = regRes.data.token;
    console.log('Got Token.');
    
    // 2. Hit the failing AI endpoint
    console.log('Triggering AI Assessment Generation...');
    const aiRes = await axios.post('http://localhost:5000/api/assessment/generate', {
      role: 'Software Engineer',
      type: 'aptitude'
    }, {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    console.log('SUCCESS:', aiRes.data);
  } catch (err) {
    console.error('SERVER ERROR RESPONSE:', err.response?.data || err.message);
  }
}

testEndpoint();

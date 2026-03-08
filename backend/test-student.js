const axios = require('axios');

async function testStudentEndpoint() {
  try {
    const randomEmail = `test_student_${Date.now()}@test.com`;
    console.log('Registering user...', randomEmail);
    const regRes = await axios.post('http://localhost:5000/api/auth/register', {
        name: "Test Stud",
        email: randomEmail,
        password: "password123",
        role: "student"
    });
    
    const token = regRes.data.token;
    console.log('Got Token.');
    
    console.log('Triggering AI Student Profile Analysis...');
    // We pass an empty body to analyze the existing default student profile
    const aiRes = await axios.post('http://localhost:5000/api/student/analyze', {}, {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    console.log('SUCCESS:', aiRes.data);
  } catch (err) {
    console.error('SERVER ERROR RESPONSE:', err.response?.data || err.message);
  }
}

testStudentEndpoint();

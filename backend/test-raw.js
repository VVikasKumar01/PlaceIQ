const axios = require('axios');
require('dotenv').config();

async function rawRest() {
  try {
    const groqKey = process.env.GROQ_API_KEY;
    const body = {
      model: 'llama-3.1-8b-instant',
      messages: [{ role: 'user', content: 'Say hi' }],
      temperature: 0.7,
      max_tokens: 50
    };
    
    console.log('Sending chat completion request...');
    
    // Testing the exact same request format used in the controller
    const res = await axios.post('https://api.groq.com/openai/v1/chat/completions', body, {
      headers: {
        'Authorization': `Bearer ${groqKey}`,
        'Content-Type': 'application/json'
      }
    });
    
    console.log('SUCCESS:', res.data.choices[0].message.content);
  } catch (err) {
    console.error('REST ERROR:', err.response?.data || err.message);
  }
}

rawRest();

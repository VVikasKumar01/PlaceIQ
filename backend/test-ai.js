const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

async function test() {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    console.log('API Key present:', !!apiKey);
    console.log('API Key length:', apiKey ? apiKey.length : 0);
    if (!apiKey) return;

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ 
      model: 'gemini-1.5-flash-latest'
    });
    
    console.log('Attempting to generate content...');
    const result = await model.generateContent('Hi');
    const response = await result.response;
    console.log('SUCCESS:', response.text());
  } catch (err) {
    console.error('--- ERROR CAUGHT ---');
    console.error('Message:', err.message);
    console.error('Status:', err.status);
    console.error('Details:', JSON.stringify(err.response || {}, null, 2));
    console.error('Stack:', err.stack);
  }
}

test();

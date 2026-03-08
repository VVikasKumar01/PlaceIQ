const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

async function test() {
  console.log('--- SYSTEM INFO ---');
  console.log('Node Version:', process.version);
  console.log('Platform:', process.platform);

  const apiKey = process.env.GEMINI_API_KEY;
  console.log('API Key present:', !!apiKey);
  if (!apiKey) return;

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    console.log('SDK Initialized');

    const modelName = 'gemini-1.5-flash';
    console.log(`Testing model: ${modelName}`);
    
    const model = genAI.getGenerativeModel({ model: modelName });
    const result = await model.generateContent('Say hello');
    const response = await result.response;
    const text = response.text();
    console.log('SUCCESS Result:', text);
  } catch (err) {
    console.log('--- ERROR IN TEST ---');
    console.log('Name:', err.name);
    console.log('Message:', err.message);
    if (err.response) {
      console.log('Response Status:', err.response.status);
      console.log('Response Data:', JSON.stringify(err.response.data, null, 2));
    }
    console.log('Stack:', err.stack);
  }
}

test().then(() => console.log('Test function finished'));

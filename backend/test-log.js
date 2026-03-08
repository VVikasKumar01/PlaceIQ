const { GoogleGenerativeAI } = require('@google/generative-ai');
const fs = require('fs');
require('dotenv').config();

async function test() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return;

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const result = await model.generateContent('Hi');
    fs.writeFileSync('error.txt', 'SUCCESS: ' + result.response.text());
  } catch (err) {
    fs.writeFileSync('error.txt', 'ERROR: ' + err.message + '\nSTATUS: ' + err.status);
  }
}

test();

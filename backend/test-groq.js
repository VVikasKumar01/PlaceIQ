const Groq = require('groq-sdk');
require('dotenv').config();

async function testGroq() {
  try {
    const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
    console.log('Calling Groq API...');
    
    const completion = await groq.chat.completions.create({
      messages: [{ role: 'user', content: 'Say hello world in exactly two words.' }],
      model: MODEL_NAME,
      max_tokens: 50,
    });
    
    console.log('SUCCESS Response:', completion.choices[0].message.content);
  } catch (err) {
    console.error('GROQ ERROR:', err.message);
  }
}

testGroq();

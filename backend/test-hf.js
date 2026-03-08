const { HfInference } = require('@huggingface/inference');
require('dotenv').config();

async function testHF() {
  try {
    const hfToken = process.env.HF_API_TOKEN || process.env.GEMINI_API_KEY;
    console.log('Using Token:', hfToken ? 'PRESENT' : 'MISSING');
    
    // Using a very fast, free model for testing
    const hf = new HfInference(hfToken);
    console.log('Calling Hugging Face Inference API...');
    
    const res = await hf.chatCompletion({
      model: 'meta-llama/Meta-Llama-3-8B-Instruct',
      messages: [{ role: 'user', content: 'Say hello world in exactly two words.' }],
      max_tokens: 50,
    });
    
    console.log('SUCCESS Response:', res.choices[0].message.content);
  } catch (err) {
    console.error('HF ERROR:', err.message);
  }
}

testHF();

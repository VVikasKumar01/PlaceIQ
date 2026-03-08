const Groq = require('groq-sdk');
const fs = require('fs');
require('dotenv').config();

async function listModels() {
  try {
    const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
    const modelsResponse = await groq.models.list();
    
    // Filter for models with 'llama' in the ID
    const llamaModels = modelsResponse.data
      .filter(m => m.id.toLowerCase().includes('llama'))
      .map(m => m.id);
      
    fs.writeFileSync('groq_models.txt', llamaModels.join('\n'));
    console.log("Saved to groq_models.txt");
  } catch (err) {
    console.error('GROQ ERROR:', err.message);
  }
}

listModels();

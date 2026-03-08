const Groq = require('groq-sdk');
require('dotenv').config();

async function listModels() {
  try {
    const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
    const modelsResponse = await groq.models.list();
    console.log("AVAILABLE GROQ MODELS:");
    
    // Filter for models with 'llama' in the ID
    const llamaModels = modelsResponse.data
      .filter(m => m.id.toLowerCase().includes('llama'))
      .map(m => m.id);
      
    console.log(llamaModels);
    
    // Test the first available Llama model
    if (llamaModels.length > 0) {
      const bestModel = llamaModels[0];
      console.log(`\nTesting model: ${bestModel}`);
      const completion = await groq.chat.completions.create({
        messages: [{ role: 'user', content: 'Say hello' }],
        model: bestModel,
        max_tokens: 50,
      });
      console.log('SUCCESS:', completion.choices[0].message.content);
    }
  } catch (err) {
    console.error('GROQ ERROR:', err.message);
  }
}

listModels();

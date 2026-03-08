# PlaceIQ AI Backend in Google Colab (Run this cell)
# 1. Go to Runtime > Change runtime type > Hardware accelerator (T4 GPU)
# 2. Run this cell. It will install dependencies and start a Flask server with Ngrok.
# 3. Copy the Ngrok URL and paste it into your PlaceIQ backend .env file as COLAB_API_URL.

!pip install -q flask flask-cors pyngrok transformers torch accelerate python-dotenv

from flask import Flask, request, jsonify
from flask_cors import CORS
from pyngrok import ngrok
import torch
from transformers import pipeline

app = Flask(__name__)
CORS(app)

print("Loading Meta-Llama-3-8B-Instruct...")
pipe = pipeline("text-generation", model="meta-llama/Meta-Llama-3-8B-Instruct", device_map="auto", torch_dtype=torch.float16)
print("Model loaded successfully!")

@app.route('/generate', methods=['POST'])
def generate():
    data = request.json
    prompt = data.get('prompt', '')
    max_tokens = data.get('max_tokens', 1500)
    
    # Format prompt for Llama 3 Instruction model
    formatted_prompt = f"<|begin_of_text|><|start_header_id|>user<|end_header_id|>\n\n{prompt}<|eot_id|><|start_header_id|>assistant<|end_header_id|>\n\n"
    
    outputs = pipe(formatted_prompt, max_new_tokens=max_tokens, do_sample=True, temperature=0.7, top_p=0.9)
    response_text = outputs[0]["generated_text"][len(formatted_prompt):].strip()
    return jsonify({"text": response_text})

if __name__ == '__main__':
    # Enter your ngrok authtoken here if required, or sign up for free at ngrok.com
    ngrok.set_auth_token("3AeuloDRasPJ4dkqeGC6takjZGD_SvVMRqTmqHEqicveoBmt")
    public_url = ngrok.connect(5000).public_url
    print(f"==================================================")
    print(f"🚀 COPY THIS URL TO YOUR .env AS COLAB_API_URL:")
    print(f"👉 {public_url} 👈")
    print(f"==================================================")
    
    app.run(port=5000)

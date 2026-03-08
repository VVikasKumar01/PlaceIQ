const Groq = require('groq-sdk');
require('dotenv').config();

function getAI() {
  const groqKey = process.env.GROQ_API_KEY;
  if (!groqKey) return null;
  return new Groq({ apiKey: groqKey });
}

const MODEL_NAME = 'meta-llama/llama-4-scout-17b-16e-instruct';

const generateGroq = async (prompt) => {
  const groq = getAI();
  if(!groq) throw new Error("No API Token provided for AI. Please update .env");

  const completion = await groq.chat.completions.create({
    messages: [{ role: 'user', content: prompt }],
    model: MODEL_NAME,
    temperature: 0.7,
    max_tokens: 1500,
  });
  
  return completion.choices[0].message.content;
};



// POST /api/resume/parse
// Body: { resumeText: "full text of the resume" }
const parseResume = async (req, res) => {
  try {
    const { resumeText } = req.body;
    if (!resumeText || resumeText.trim().length < 50) {
      return res.status(400).json({ error: 'Resume text is too short or empty' });
    }

    const prompt = `
      You are an expert ATS (Applicant Tracking System). Extract structured information from the following resume text.
      
      Resume:
      ---
      ${resumeText}
      ---
      
      Respond ONLY with valid JSON in this exact structure. If a field is not found, use null:
      {
        "name": "Candidate Name",
        "email": "email@example.com",
        "phone": "phone number",
        "cgpa": 7.5,
        "branch": "CSE",
        "internships": 2,
        "projects": 3,
        "backlogs": 0,
        "certifications": 1,
        "skills": ["Python", "React", "SQL"],
        "communication": 3,
        "aptitude_score": 65,
        "technical_score": 60,
        "has_github": 1,
        "has_leetcode": 0,
        "github_url": "https://github.com/...",
        "linkedin_url": "https://linkedin.com/in/...",
        "summary": "One-sentence summary of the candidate",
        "projectDetails": [
          {
            "title": "Project Name",
            "description": "Brief description",
            "techStack": ["React", "Node.js"],
            "liveLink": "",
            "githubLink": ""
          }
        ]
      }
    `;

    const aiText = await generateGroq(prompt);
    let text = aiText.trim();
    
    // Robust JSON extraction
    const firstBrace = text.indexOf('{');
    const firstBracket = text.indexOf('[');
    let startIdx = -1;
    if (firstBrace !== -1 && firstBracket !== -1) startIdx = Math.min(firstBrace, firstBracket);
    else if (firstBrace !== -1) startIdx = firstBrace;
    else startIdx = firstBracket;

    if (startIdx !== -1) {
      const lastBrace = text.lastIndexOf('}');
      const lastBracket = text.lastIndexOf(']');
      const endIdx = Math.max(lastBrace, lastBracket);
      if (endIdx > startIdx) {
        text = text.substring(startIdx, endIdx + 1);
      }
    }

    try {
      const parsed = JSON.parse(text);
      res.json(parsed);
    } catch (parseError) {
      console.error("Failed to parse Resume JSON:", text);
      res.status(500).json({ error: 'Failed to extract structured data from resume' });
    }
  } catch (err) {
    console.error('Resume parse error:', err);
    res.status(500).json({ error: 'Failed to parse resume' });
  }
};

module.exports = { parseResume };

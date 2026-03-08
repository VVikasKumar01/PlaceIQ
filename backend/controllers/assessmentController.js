const Groq = require('groq-sdk');
require('dotenv').config();

const groqKey = process.env.GROQ_API_KEY;
if (!groqKey) {
  console.warn("WARNING: No GROQ_API_KEY found in environment variables.");
}
const groq = groqKey ? new Groq({ apiKey: groqKey }) : null;

const MODEL_NAME = 'meta-llama/llama-4-scout-17b-16e-instruct';

const generateGroq = async (prompt) => {
  if(!groq) throw new Error("No API Token provided for AI. Please update .env");

  const completion = await groq.chat.completions.create({
    messages: [{ role: 'user', content: prompt }],
    model: MODEL_NAME,
    temperature: 0.7,
    max_tokens: 1500,
  });
  
  return completion.choices[0].message.content;
};



// POST /api/assessment/generate
const generateTest = async (req, res) => {
  try {
    const { role = 'Software Engineer', type = 'technical' } = req.body;

    const typeDescriptions = {
      aptitude: 'numerical reasoning, logical thinking, problem solving, patterns and sequences',
      technical: `core technical concepts for ${role} (DSA, data structures, algorithms, system design)`,
      verbal: 'reading comprehension, sentence correction, vocabulary, communication scenarios',
    };

    const prompt = `Generate a ${type} assessment quiz for a student targeting the role: "${role}".
Focus areas: ${typeDescriptions[type]}.

Create exactly 5 multiple-choice questions. Each question must have 4 options and a correct answer index (0-based).

Respond ONLY with valid JSON, no markdown, no code blocks. Use this exact structure:
{"title":"Quiz Title","questions":[{"q":"Question text?","options":["Option A","Option B","Option C","Option D"],"correct":0}]}`;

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
      const quiz = JSON.parse(text);
      res.json(quiz);
    } catch (parseError) {
      console.error("Failed to parse JSON:", text);
      throw new Error("AI returned invalid JSON format. Raw output: " + aiText.substring(0, 100) + "...");
    }
  } catch (err) {
    console.error('--- RAW ASSESSMENT ERROR ---');
    console.error(err);
    if (err.error) console.error("INNER ERROR:", JSON.stringify(err.error, null, 2));
    console.error('Assessment generation error:', err.message);
    res.status(500).json({ error: 'Failed to generate assessment: ' + err.message });
  }
};

// POST /api/assessment/mock-interview
const mockInterview = async (req, res) => {
  try {
    const { role = 'Software Engineer', history = [] } = req.body;
    const questionsAsked = history.filter(m => m.role === 'ai').length;

    let prompt;
    if (history.length === 0) {
      prompt = `You are a friendly expert technical interviewer conducting a mock interview for "${role}". 
Greet the candidate warmly and ask your FIRST interview question. Be concise.
Note: After exactly 3 candidate answers, you will provide a final evaluation and end with: INTERVIEW_COMPLETE`;
    } else {
      const conversationText = history.map(m => `${m.role === 'user' ? 'Candidate' : 'Interviewer'}: ${m.text}`).join('\n');
      if (questionsAsked >= 3) {
        prompt = `You are a technical interviewer for "${role}". This is the end of the mock interview.

Conversation:
${conversationText}

Instructions: Provide a comprehensive performance evaluation covering:
1. Technical knowledge demonstrated
2. Communication clarity  
3. Areas of strength
4. Areas to improve
5. Overall score out of 10

End your response with exactly: INTERVIEW_COMPLETE`;
      } else {
        prompt = `You are a technical interviewer for "${role}".

Conversation so far:
${conversationText}

Ask interview question ${questionsAsked + 1} of 3. Keep it concise and relevant to ${role}.`;
      }
    }

    const aiText = await generateGroq(prompt);
    const isComplete = aiText.includes('INTERVIEW_COMPLETE');
    const cleanText = aiText.replace('INTERVIEW_COMPLETE', '').trim();

    res.json({ text: cleanText, isComplete });
  } catch (err) {
    console.error('Mock interview error:', err.message);
    res.status(500).json({ error: 'Interview session failed: ' + err.message });
  }
};

// POST /api/assessment/analyze-results
// Generates a detailed analysis after completing a quiz or interview
const analyzeResults = async (req, res) => {
  try {
    const { type, role, quizResult, interviewHistory } = req.body;

    let prompt;
    if (type === 'quiz') {
      const { title, correct, total, answers } = quizResult;
      const pct = Math.round((correct / total) * 100);
      const wrongAnswers = answers.filter(a => !a.correct).map(a => `Q: ${a.q} | Your Answer: ${a.selected} | Correct: ${a.correctAnswer}`).join('\n');
      prompt = `You are a career coach analyzing a student's ${title} quiz performance for the role of "${role}".

Results: ${correct}/${total} correct (${pct}%)
Wrong answers:
${wrongAnswers || 'All correct!'}

Provide a concise analysis in JSON:
{"overallFeedback":"2-3 sentence encouraging summary","strengthAreas":["strength1","strength2"],"weakAreas":["area to improve 1","area to improve 2"],"studyPlan":["specific study tip 1","specific study tip 2","specific study tip 3"],"readinessLevel":"Beginner|Intermediate|Advanced","nextSteps":"1 sentence on what to do next"}`;
    } else {
      const convText = interviewHistory.map(m => `${m.role === 'user' ? 'Candidate' : 'Interviewer'}: ${m.text}`).join('\n\n');
      prompt = `You are a senior hiring manager analyzing a mock interview for the role of "${role}".

Interview Transcript:
${convText}

Provide a JSON analysis:
{"overallScore":8,"overallFeedback":"2-3 sentence summary","strengthAreas":["strength1","strength2"],"weakAreas":["area1","area2"],"communicationScore":7,"technicalScore":8,"studyPlan":["specific action 1","specific action 2","specific action 3"],"hiringRecommendation":"Would Hire|Maybe|Not Yet","nextSteps":"Concrete next step for improvement"}`;
    }

    const aiText = await generateGroq(prompt);
    let text = aiText.trim();
    text = text.replace(/^```json\n?/, '').replace(/^```\n?/, '').replace(/\n?```$/, '').trim();
    
    const analysis = JSON.parse(text);
    res.json(analysis);
  } catch (err) {
    console.error('Analysis error:', err.message);
    res.status(500).json({ error: 'Analysis failed: ' + err.message });
  }
};

module.exports = { generateTest, mockInterview, analyzeResults };

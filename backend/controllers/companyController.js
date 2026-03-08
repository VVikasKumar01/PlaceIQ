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



// ML Utility (mocking the Flask service)
function computePlacementScore(f) {
  const raw = ((f.cgpa - 4) / 6) * 32 + f.internships * 9 + f.projects * 4.5 + (f.skills_count / 14) * 14 + 10;
  return Math.min(99, Math.max(5, Math.round(raw)));
}

const createRole = async (req, res) => {
  try {
    const role = new Role({
      companyId: req.user.id,
      ...req.body
    });
    await role.save();
    res.status(201).json(role);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getRoles = async (req, res) => {
  try {
    const roles = await Role.find(); // In a real app, maybe filter by active or company
    res.json(roles);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const evaluateCandidate = async (req, res) => {
  try {
    const cf = req.body; // candidate and company requirements form
    
    // 1. Compute Base Fit (Rules based)
    const candidateScore = computePlacementScore({
      cgpa: cf.candidate_cgpa,
      internships: cf.candidate_internships,
      projects: cf.candidate_projects,
      skills_count: cf.candidate_skills.length + 3
    });

    const reqSkillsLower = (cf.required_skills || []).map(s => s.toLowerCase());
    const candSkillsLower = (cf.candidate_skills || []).map(s => s.toLowerCase());
    const metSkills = reqSkillsLower.filter(s => candSkillsLower.some(c => c.includes(s) || s.includes(c)));
    const skillFit = reqSkillsLower.length > 0 ? (metSkills.length / reqSkillsLower.length) * 100 : 75;

    const cgpaPass = cf.candidate_cgpa >= cf.min_cgpa;
    const criteria = [
      { name: `CGPA >= ${cf.min_cgpa}`, met: cgpaPass, partial: false, val: `${cf.candidate_cgpa} / ${cf.min_cgpa}` },
      { name: 'Skill Match', met: skillFit >= 70, partial: skillFit >= 40 && skillFit < 70, val: `${Math.round(skillFit)}%` },
      { name: 'Experience Type', met: cf.experience_type === 'fresher' || cf.candidate_internships >= 1, partial: false, val: cf.candidate_internships >= 1 ? `${cf.candidate_internships} internship(s)` : 'Fresher' },
      { name: 'Project Portfolio', met: cf.candidate_projects >= 2, partial: cf.candidate_projects === 1, val: `${cf.candidate_projects} project(s)` },
      { name: 'Placement Score', met: candidateScore >= 55, partial: candidateScore >= 40 && candidateScore < 55, val: `${candidateScore}%` },
    ];

    const metCount = criteria.filter(c => c.met).length;
    const partialCount = criteria.filter(c => c.partial).length;
    const fitScore = Math.round((metCount + partialCount * 0.5) / criteria.length * 100);

    let verdict, verdictClass;
    if (fitScore >= 70 && cgpaPass) { verdict = '✅ Recommended to Hire'; verdictClass = 'verdict-hire'; }
    else if (fitScore >= 45) { verdict = '⚠️ Consider with Conditions'; verdictClass = 'verdict-maybe'; }
    else { verdict = '❌ Does Not Meet Requirements'; verdictClass = 'verdict-no'; }

    const missingSkills = reqSkillsLower.filter(s => !candSkillsLower.some(c => c.includes(s) || s.includes(c)));

    // 2. Add LLM Analysis
    let llmAnalysis = "Candidate meets basic requirements based on algorithm.";
    try {
      const prompt = `
        You are an expert HR Technical Recruiter. Evaluate this candidate for the role of ${cf.role} at ${cf.company}.
        Role Requirements: Min CGPA ${cf.min_cgpa}, Skills: ${reqSkillsLower.join(', ')}
        Candidate Profile: Name ${cf.candidate_name}, CGPA ${cf.candidate_cgpa}, Skills: ${candSkillsLower.join(', ')}
        Internships: ${cf.candidate_internships}, Projects: ${cf.candidate_projects}
        
        Write a 2-3 sentence professional summary of their fit, highlighting strengths and specific areas of concern.
        Provide honest feedback as if advising a hiring manager.
      `;

      llmAnalysis = await generateGroq(prompt);
    } catch (llmError) {
      console.error("Gemini Evaluation Failed:", llmError);
    }

    res.json({
      fitScore,
      verdict,
      verdictClass,
      criteria,
      missingSkills,
      candidateScore,
      skillFit,
      cgpaPass,
      llmAnalysis
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = { evaluateCandidate, getRoles, createRole };

const Groq = require('groq-sdk');
const User = require('../models/User');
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



// ML Utility (mocking the Flask service for now, but in reality this could be an external call)
function computePlacementScore(f) {
  const actualProjects = f.projectDetails && f.projectDetails.length > 0 ? f.projectDetails.length : f.projects;
  const hasGit = (f.githubProfile && f.githubProfile.length > 5) ? 1 : f.has_github;
  const hasLeet = (f.leetcodeProfile && f.leetcodeProfile.length > 5) ? 1 : f.has_leetcode;

  const raw =
    ((f.cgpa - 4) / 6) * 32 +
    f.internships * 9 +
    actualProjects * 4.5 +
    -f.backlogs * 7 +
    (f.skills_count / 14) * 14 +
    ((f.communication - 1) / 4) * 9 +
    ((f.aptitude_score - 20) / 80) * 9 +
    ((f.technical_score - 20) / 80) * 13 +
    f.certifications * 2.5 +
    hasGit * 4.5 +
    hasLeet * 6 +
    (f.branch_score - 0.7) / 0.4 * 4;
  const noise = (Math.random() - 0.5) * 4;
  return Math.min(99, Math.max(5, Math.round(raw + noise)));
}

function shapContributions(f) {
  const actualProjects = f.projectDetails && f.projectDetails.length > 0 ? f.projectDetails.length : f.projects;
  const hasGit = (f.githubProfile && f.githubProfile.length > 5) ? 1 : f.has_github;
  const hasLeet = (f.leetcodeProfile && f.leetcodeProfile.length > 5) ? 1 : f.has_leetcode;

  return [
    { label: 'CGPA', val: f.cgpa, shap: ((f.cgpa - 6.5) / 3.5) * 18 },
    { label: 'Technical Score', val: f.technical_score + '/100', shap: ((f.technical_score - 50) / 50) * 12 },
    { label: 'Internships', val: f.internships, shap: (f.internships - 0.5) * 8 },
    { label: 'Projects', val: actualProjects, shap: (actualProjects - 1.5) * 5 },
    { label: 'LeetCode', val: hasLeet ? 'Yes' : 'No', shap: hasLeet ? 5 : -3 },
    { label: 'Backlogs', val: f.backlogs, shap: -f.backlogs * 7 },
    { label: 'Communication', val: ['','Poor','Below Avg','Average','Good','Excellent'][f.communication] || 'Avg', shap: (f.communication - 3) * 3 },
    { label: 'GitHub', val: hasGit ? 'Yes' : 'No', shap: hasGit ? 4 : -2 },
  ];
}

const updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    
    user.studentProfile = { ...user.studentProfile, ...req.body };
    await user.save();
    
    res.json(user.studentProfile);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const analyzeProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    
    // Update profile before analysis if body provides data
    if (Object.keys(req.body).length > 0) {
      user.studentProfile = { ...user.studentProfile, ...req.body };
    }
    
    const f = user.studentProfile;
    const score = computePlacementScore(f);
    const shap = shapContributions(f);
    
    let tier, message;
    if (score >= 75) { tier = '⭐ Dream'; message = "Excellent profile! You're positioned for top-tier and core companies."; }
    else if (score >= 55) { tier = '💼 Core'; message = "Good profile! A few targeted improvements can unlock dream companies."; }
    else if (score >= 40) { tier = '🛡️ Safe'; message = "Decent profile. Strategic upskilling will boost you significantly."; }
    else { tier = '⚠️ At Risk'; message = "Your profile needs work — but the roadmap below will get you there."; }

    // --- GEMINI INTEGRATION & FRAUD DETECTION ---
    let roadmap = null;
    try {
      const projectSummaries = (f.projectDetails && f.projectDetails.length > 0)
        ? f.projectDetails.map(p => `- ${p.title}: ${p.description} (Tech: ${p.techStack.join(', ')}) [Link: ${p.liveLink || 'N/A'}]`).join('\n')
        : f.projects + ' generic projects';

      const prompt = `
        You are an elite Placement Analyzer & Fraud Detector for the PlaceIQ platform.
        Analyze this student profile specifically targeting the role of: "${f.targetRole}".
        
        Student Profile:
        Target Role: ${f.targetRole}
        CGPA: ${f.cgpa}
        Internships: ${f.internships}
        Skills: ${f.skills.join(', ')}
        GitHub Profile: ${f.githubProfile || 'Not provided'}
        LeetCode/Coding Profile: ${f.leetcodeProfile || 'Not provided'}
        LinkedIn Profile: ${f.linkedinProfile || 'Not provided'}
        
        Projects Provided:
        ${projectSummaries}
        
        Tasks:
        1. Fraud Detection / Credibility Check: Evaluate the project descriptions and claimed profiles. Are their claims realistic? Look for impossibilities (e.g. claiming to build a massive enterprise OS entirely alone in a stack they don't know). Are the links actually valid-looking domains? Flag it as either "Safe" or "Suspicious" and give a brief reason.
        2. Role Analysis: Evaluate how well exactly they fit their Target Role ("${f.targetRole}"). Suggest 2 alternative roles they are strongly suited for.
        3. Roadmap Generation: Generate a tailored 3-month action plan to master their Target Role. In the 'resources' array for each month, specifically list FREE courses and internships available online (e.g., Microsoft Learn, Infosys Springboard, Eduskills, Forage).
        
        Respond ONLY with a valid JSON object matching exactly this structure:
        {
          "credibility": {
            "status": "Safe" | "Suspicious",
            "reason": "Explanation of findings"
          },
          "roleAnalysis": {
            "targetRoleFit": "Brief analysis of how they fit their target role",
            "recommendedAlternatives": ["Alternative Role 1", "Alternative Role 2"]
          },
          "summary": "1-2 sentence encouraging summary",
          "quickWins": ["1 quick action", "Another quick action"],
          "months": [
            {
              "title": "Month 1 Focus",
              "focus": "Core area of focus",
              "goal": "Main goal",
              "tasks": ["Task 1", "Task 2", "Task 3"],
              "resources": ["Free Course 1", "Free Internship 2"]
            }
            // Repeat for Month 2 and Month 3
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

      roadmap = JSON.parse(text);
    } catch (llmError) {
      console.error("Gemini Roadmap Generation Failed:", llmError);
      // Fallback
      roadmap = {
        summary: "Based on your current profile, here is a structured fallback plan.",
        quickWins: ["Update resume", "Push projects to GitHub"],
        months: [
          { title: "Foundation", focus: "DSA & Core CS", goal: "Strengthen basics", tasks: ["Solve LeetCode", "Review OS/DBMS"], resources: ["GeeksforGeeks"] },
          { title: "Building", focus: "Projects", goal: "Full-stack project", tasks: ["Build a MERN app", "Deploy to Vercel"], resources: ["FreeCodeCamp"] },
          { title: "Polishing", focus: "Interviews", goal: "Mock interviews", tasks: ["Mock technical interviews", "Aptitude prep"], resources: ["Pramp", "IndiaBix"] }
        ]
      }
    }
    
    user.studentResult = { score, tier, message, shap, roadmap };
    await user.save();
    
    res.json(user.studentResult);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = { updateProfile, analyzeProfile };

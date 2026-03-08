const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['student', 'institute', 'company'], required: true },
    org: { type: String }, // College name or Company name

    // Student specific fields
    studentProfile: {
      targetRole: { type: String, default: 'Software Engineer' },
      cgpa: { type: Number, default: 0 },
      internships: { type: Number, default: 0 },
      projects: { type: Number, default: 0 },
      projectDetails: [{
        title: String,
        description: String,
        techStack: [String],
        liveLink: String,
        githubLink: String
      }],
      backlogs: { type: Number, default: 0 },
      skills_count: { type: Number, default: 0 },
      communication: { type: Number, default: 3 },
      aptitude_score: { type: Number, default: 0 },
      technical_score: { type: Number, default: 0 },
      certifications: { type: Number, default: 0 },
      has_github: { type: Number, default: 0 }, // 0 or 1
      githubProfile: { type: String },
      has_leetcode: { type: Number, default: 0 }, // 0 or 1
      leetcodeProfile: { type: String },
      linkedinProfile: { type: String },
      branch_score: { type: Number, default: 1.0 },
      skills: [{ type: String }],
      branch: { type: String, default: 'CSE' }
    },
    
    // Last computed result for student
    studentResult: {
      score: Number,
      tier: String,
      message: String,
      shap: Array,
      roadmap: Object
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);

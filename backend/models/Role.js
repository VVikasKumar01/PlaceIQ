const mongoose = require('mongoose');

const roleSchema = new mongoose.Schema(
  {
    companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    companyName: { type: String, required: true },
    title: { type: String, required: true },
    min_cgpa: { type: Number, required: true },
    required_skills: [{ type: String }],
    experience_type: { type: String, enum: ['fresher', 'experienced', 'both'], default: 'fresher' },
    active: { type: Boolean, default: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Role', roleSchema);

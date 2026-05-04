const mongoose = require('mongoose');

const JobSchema = new mongoose.Schema({
  title: { type: String, required: true },
  company: { type: String, required: true },
  industry: { type: String, required: true },
  type: { type: String, enum: ['Full-time', 'Part-time', 'Remote', 'Contract'], required: true },
  location: { type: String, default: 'Not specified' },
  salary: { type: String, default: 'Competitive' },
  salaryNum: { type: Number, default: 50 },
  desc: { type: String, required: true },
  qual: { type: String },
  resp: { type: String },
  emoji: { type: String, default: '🏢' },
  employerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

module.exports = mongoose.model('Job', JobSchema);

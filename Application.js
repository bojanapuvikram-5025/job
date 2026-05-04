const mongoose = require('mongoose');

const ApplicationSchema = new mongoose.Schema({
  jobId: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
  seekerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['Under Review', 'Interview Scheduled', 'Rejected', 'Hired'], default: 'Under Review' },
  appliedDate: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Application', ApplicationSchema);

const express = require('express');
const router = express.Router();
const Application = require('../models/Application');
const Job = require('../models/Job');
const { protect, authorize } = require('../middleware/auth');

// @route   POST /api/applications
router.post('/', protect, authorize('seeker'), async (req, res) => {
  try {
    const { jobId } = req.body;
    
    const exists = await Application.findOne({ jobId, seekerId: req.user.id });
    if (exists) return res.status(400).json({ message: 'Already applied to this job' });
    
    const app = await Application.create({
      jobId, seekerId: req.user.id,
      appliedDate: new Date().toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})
    });
    res.status(201).json(app);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/applications
// returns applications related to user (seeker gets all their apps, employer gets all apps for their jobs)
router.get('/', protect, async (req, res) => {
  try {
    if (req.user.role === 'seeker') {
      const apps = await Application.find({ seekerId: req.user.id }).populate('jobId');
      return res.json(apps);
    } else {
      // Find all jobs by this employer
      const myJobs = await Job.find({ employerId: req.user.id }).select('_id');
      const jobIds = myJobs.map(j => j._id);
      const apps = await Application.find({ jobId: { $in: jobIds } }).populate('seekerId', 'first last email title about skills resumeUrl');
      return res.json(apps);
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   DELETE /api/applications/:id
router.delete('/:id', protect, authorize('seeker'), async (req, res) => {
  try {
    const app = await Application.findById(req.params.id);
    if (!app) return res.status(404).json({ message: 'Application not found' });
    
    if (app.seekerId.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    await app.deleteOne();
    res.json({ message: 'Application withdrawn' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   PUT /api/applications/:id
router.put('/:id', protect, authorize('employer'), async (req, res) => {
  try {
    const { status } = req.body;
    const app = await Application.findById(req.params.id).populate('jobId');
    if (!app) return res.status(404).json({ message: 'Application not found' });
    
    // Check if this employer owns the job
    const job = await Job.findById(app.jobId);
    if (!job || job.employerId.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    app.status = status;
    await app.save();
    res.json(app);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;

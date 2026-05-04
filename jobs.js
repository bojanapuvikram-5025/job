const express = require('express');
const router = express.Router();
const Job = require('../models/Job');
const { protect, authorize } = require('../middleware/auth');

// @route   GET /api/jobs
router.get('/', async (req, res) => {
  try {
    // Basic filtering from query params
    const filter = {};
    if (req.query.type) filter.type = req.query.type;
    if (req.query.industry) filter.industry = req.query.industry;
    
    // Search
    if (req.query.q) {
      filter.$or = [
        { title: { $regex: req.query.q, $options: 'i' } },
        { company: { $regex: req.query.q, $options: 'i' } }
      ];
    }
    
    const jobs = await Job.find(filter).sort({ createdAt: -1 });
    
    // Filter by salary band if provided
    let filteredJobs = jobs;
    if (req.query.salaryBand) {
      const band = req.query.salaryBand;
      filteredJobs = jobs.filter(j => {
        if (band === '0' && j.salaryNum >= 50) return false;
        if (band === '50' && (j.salaryNum < 50 || j.salaryNum >= 100)) return false;
        if (band === '100' && j.salaryNum < 100) return false;
        return true;
      });
    }

    res.json(filteredJobs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/jobs
router.post('/', protect, authorize('employer'), async (req, res) => {
  try {
    const job = await Job.create({
      ...req.body,
      posted: 'Just now', // frontend logic
      employerId: req.user.id
    });
    res.status(201).json(job);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   DELETE /api/jobs/:id
router.delete('/:id', protect, authorize('employer'), async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    
    if (job.employerId.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    await job.deleteOne();
    res.json({ message: 'Job removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;

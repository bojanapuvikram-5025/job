const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

// @route   POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const email = req.body.email ? req.body.email.toLowerCase() : '';
    const { first, last, password, role, title, company, industry } = req.body;
    
    let user = await User.findOne({ email });
    if (user) return res.status(400).json({ message: 'mail is already existed' });

    
    user = await User.create({
      first, last, email, password, role, title, company, industry
    });
    
    res.status(201).json({
      _id: user._id, first: user.first, last: user.last,
      email: user.email, role: user.role, title: user.title,
      company: user.company, industry: user.industry,
      token: generateToken(user._id)
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const email = req.body.email ? req.body.email.toLowerCase() : '';
    const { password } = req.body;
    const user = await User.findOne({ email });

    
    if (user && (await user.matchPassword(password))) {
      res.json({
        _id: user._id, first: user.first, last: user.last,
        email: user.email, role: user.role, title: user.title,
        company: user.company, industry: user.industry,
        token: generateToken(user._id)
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/auth/google
router.post('/google', async (req, res) => {
  try {
    const email = req.body.email ? req.body.email.toLowerCase() : '';
    const { first, last, sub } = req.body;
    let user = await User.findOne({ email });

    
    if (!user) {
      user = await User.create({
        first, last, email, googleId: sub, role: 'seeker' // default to seeker for google
      });
    }
    
    res.json({
      _id: user._id, first: user.first, last: user.last,
      email: user.email, role: user.role, title: user.title,
      company: user.company, industry: user.industry,
      token: generateToken(user._id)
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/auth/me
router.get('/me', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   PUT /api/auth/profile
router.put('/profile', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    user.first = req.body.first || user.first;
    user.last = req.body.last || user.last;
    if (req.body.email && req.body.email.toLowerCase() !== user.email) {
      const email = req.body.email.toLowerCase();
      const emailExists = await User.findOne({ email });
      if (emailExists) return res.status(400).json({ message: 'Email already in use' });
      user.email = email;
    }

    
    if (user.role === 'seeker') {
      user.title = req.body.title || user.title;
      user.about = req.body.about || user.about;
      user.skills = req.body.skills || user.skills;
      user.resumeUrl = req.body.resumeUrl || user.resumeUrl;
    } else {
      user.company = req.body.company || user.company;
      user.industry = req.body.industry || user.industry;
      user.bio = req.body.bio || user.bio;
    }
    
    const updatedUser = await user.save();
    res.json(updatedUser);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/auth/forgot-password
router.post('/forgot-password', async (req, res) => {
  try {
    const email = req.body.email ? req.body.email.toLowerCase() : '';
    const user = await User.findOne({ email });

    if (!user) return res.status(404).json({ message: 'No account found with this email' });
    
    // In real app, send email with token. Here just success.
    res.json({ message: 'Email verified. You can now reset your password.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/auth/reset-password
router.post('/reset-password', async (req, res) => {
  try {
    const email = req.body.email ? req.body.email.toLowerCase() : '';
    const { password } = req.body;
    const user = await User.findOne({ email });

    if (!user) return res.status(404).json({ message: 'User not found' });
    
    user.password = password;
    await user.save();
    
    res.json({ message: 'Password reset successful' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;


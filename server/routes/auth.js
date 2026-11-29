const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const router = express.Router();

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

const sanitizeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  isActive: user.isActive,
  profile: user.profile,
  createdAt: user.createdAt,
});

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }

    const allowedRole = role === 'client' ? 'client' : 'freelancer';
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists' });
    }

    const user = await User.create({
      name,
      email,
      password,
      role: allowedRole,
    });

    return res.status(201).json({
      token: generateToken(user._id),
      user: sanitizeUser(user),
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Registration failed' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    if (!user.isActive) {
      return res.status(403).json({ message: 'Account has been deactivated by admin' });
    }

    return res.json({
      token: generateToken(user._id),
      user: sanitizeUser(user),
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Login failed' });
  }
});

// GET /api/auth/me
router.get('/me', protect, async (req, res) => {
  return res.json({ user: sanitizeUser(req.user) });
});

// PUT /api/auth/profile
router.put('/profile', protect, async (req, res) => {
  try {
    const { name, profile } = req.body;
    const user = await User.findById(req.user._id);

    if (name && name.trim()) {
      user.name = name.trim();
    }

    if (profile && typeof profile === 'object') {
      user.profile = {
        title: profile.title ?? user.profile.title,
        bio: profile.bio ?? user.profile.bio,
        skills: Array.isArray(profile.skills)
          ? profile.skills.map((s) => s.trim()).filter(Boolean)
          : user.profile.skills,
        hourlyRate:
          profile.hourlyRate !== undefined ? Number(profile.hourlyRate) || 0 : user.profile.hourlyRate,
        portfolioUrl: profile.portfolioUrl ?? user.profile.portfolioUrl,
        location: profile.location ?? user.profile.location,
      };
    }

    await user.save();
    return res.json({ user: sanitizeUser(user) });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Profile update failed' });
  }
});

module.exports = router;

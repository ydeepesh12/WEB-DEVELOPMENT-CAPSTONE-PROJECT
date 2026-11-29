const express = require('express');
const mongoose = require('mongoose');
const User = require('../models/User');
const Review = require('../models/Review');
const Project = require('../models/Project');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// GET /api/users/freelancers
router.get('/freelancers', async (req, res) => {
  try {
    const freelancers = await User.aggregate([
      { $match: { role: 'freelancer', isActive: true } },
      {
        $lookup: {
          from: 'reviews',
          localField: '_id',
          foreignField: 'freelancer',
          as: 'reviews',
        },
      },
      {
        $lookup: {
          from: 'projects',
          let: { freelancerId: '$_id' },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ['$selectedFreelancer', '$$freelancerId'] },
                    { $eq: ['$status', 'completed'] },
                  ],
                },
              },
            },
          ],
          as: 'completedProjects',
        },
      },
      {
        $addFields: {
          reviewCount: { $size: '$reviews' },
          averageRating: {
            $cond: [
              { $gt: [{ $size: '$reviews' }, 0] },
              { $round: [{ $avg: '$reviews.rating' }, 2] },
              0,
            ],
          },
          completedCount: { $size: '$completedProjects' },
        },
      },
      {
        $project: {
          password: 0,
          reviews: 0,
          completedProjects: 0,
        },
      },
      { $sort: { averageRating: -1, completedCount: -1, createdAt: -1 } },
    ]);

    return res.json({ freelancers });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to fetch freelancers' });
  }
});

// GET /api/users/freelancers/:id
router.get('/freelancers/:id', async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid freelancer ID' });
    }

    const user = await User.findOne({ _id: req.params.id, role: 'freelancer' })
      .select('-password')
      .lean();

    if (!user) {
      return res.status(404).json({ message: 'Freelancer not found' });
    }

    const [reviews, completedProjects] = await Promise.all([
      Review.find({ freelancer: user._id })
        .populate('client', 'name')
        .populate('project', 'title completedAt')
        .sort({ createdAt: -1 })
        .lean(),
      Project.find({ selectedFreelancer: user._id, status: 'completed' })
        .select('title category agreedAmount budget completedAt')
        .sort({ completedAt: -1 })
        .lean(),
    ]);

    const reviewCount = reviews.length;
    const averageRating =
      reviewCount > 0
        ? Number((reviews.reduce((acc, r) => acc + r.rating, 0) / reviewCount).toFixed(2))
        : 0;

    return res.json({
      freelancer: {
        ...user,
        reviewCount,
        averageRating,
        completedCount: completedProjects.length,
      },
      reviews,
      completedProjects,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to fetch freelancer profile' });
  }
});

// GET /api/users (Admin only)
router.get('/', protect, authorize('admin'), async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    return res.json({ users });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to fetch users' });
  }
});

// PATCH /api/users/:id/toggle-active (Admin only)
router.patch('/:id/toggle-active', protect, authorize('admin'), async (req, res) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot deactivate your own admin account' });
    }

    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.isActive = !user.isActive;
    await user.save();

    return res.json({ user });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to update user status' });
  }
});

module.exports = router;

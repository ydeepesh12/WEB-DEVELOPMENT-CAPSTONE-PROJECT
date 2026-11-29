const express = require('express');
const Review = require('../models/Review');
const Project = require('../models/Project');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// POST /api/reviews
router.post('/', protect, authorize('client', 'admin'), async (req, res) => {
  try {
    const { projectId, rating, comment } = req.body;

    if (!projectId || !rating || !comment) {
      return res.status(400).json({ message: 'Project, rating, and comment are required' });
    }

    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (
      req.user.role !== 'admin' &&
      project.client.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: 'Only the project client can submit a review' });
    }

    if (project.status !== 'completed') {
      return res.status(400).json({ message: 'Reviews can only be submitted after project completion' });
    }

    if (!project.selectedFreelancer) {
      return res.status(400).json({ message: 'No freelancer assigned to this project' });
    }

    const existing = await Review.findOne({ project: project._id });
    if (existing) {
      return res.status(409).json({ message: 'A review already exists for this project' });
    }

    const review = await Review.create({
      project: project._id,
      client: project.client,
      freelancer: project.selectedFreelancer,
      rating: Number(rating),
      comment: comment.trim(),
    });

    const populated = await Review.findById(review._id)
      .populate('client', 'name')
      .populate('freelancer', 'name')
      .populate('project', 'title');

    return res.status(201).json({ review: populated });
  } catch (error) {
    return res.status(400).json({ message: error.message || 'Failed to submit review' });
  }
});

// GET /api/reviews/freelancer/:freelancerId
router.get('/freelancer/:freelancerId', async (req, res) => {
  try {
    const reviews = await Review.find({ freelancer: req.params.freelancerId })
      .populate('client', 'name profile.location')
      .populate('project', 'title agreedAmount completedAt')
      .sort({ createdAt: -1 });

    const totalReviews = reviews.length;
    const averageRating =
      totalReviews > 0
        ? Number(
            (reviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews).toFixed(2)
          )
        : 0;

    return res.json({ reviews, totalReviews, averageRating });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to fetch reviews' });
  }
});

module.exports = router;

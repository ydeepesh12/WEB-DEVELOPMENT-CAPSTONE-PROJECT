const express = require('express');
const mongoose = require('mongoose');
const User = require('../models/User');
const Project = require('../models/Project');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// GET /api/reports/top-freelancers
// MongoDB Aggregation pipeline: ranks freelancers by averageRating, completedProjects, and totalEarnings
router.get('/top-freelancers', async (req, res) => {
  try {
    const limit = Math.min(Number(req.query.limit) || 10, 50);

    const topFreelancers = await User.aggregate([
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
          totalEarnings: {
            $sum: {
              $map: {
                input: '$completedProjects',
                as: 'p',
                in: { $ifNull: ['$$p.agreedAmount', '$$p.budget'] },
              },
            },
          },
        },
      },
      {
        $project: {
          password: 0,
          reviews: 0,
          completedProjects: 0,
        },
      },
      {
        $sort: {
          averageRating: -1,
          completedCount: -1,
          totalEarnings: -1,
        },
      },
      { $limit: limit },
    ]);

    return res.json({ topFreelancers });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to load top freelancers report' });
  }
});

// GET /api/reports/earnings
// Role-aware earnings / spend aggregation report
router.get('/earnings', protect, async (req, res) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user._id);

    if (req.user.role === 'freelancer') {
      const [summaryResult, monthlyBreakdown, recentCompleted] = await Promise.all([
        Project.aggregate([
          { $match: { selectedFreelancer: userId } },
          {
            $group: {
              _id: '$status',
              count: { $sum: 1 },
              amount: { $sum: { $ifNull: ['$agreedAmount', '$budget'] } },
            },
          },
        ]),
        Project.aggregate([
          { $match: { selectedFreelancer: userId, status: 'completed' } },
          {
            $group: {
              _id: {
                year: { $year: { $ifNull: ['$completedAt', '$updatedAt'] } },
                month: { $month: { $ifNull: ['$completedAt', '$updatedAt'] } },
              },
              earnings: { $sum: { $ifNull: ['$agreedAmount', '$budget'] } },
              projectsCount: { $sum: 1 },
            },
          },
          { $sort: { '_id.year': -1, '_id.month': -1 } },
          { $limit: 12 },
        ]),
        Project.find({ selectedFreelancer: userId, status: 'completed' })
          .populate('client', 'name')
          .select('title agreedAmount budget completedAt')
          .sort({ completedAt: -1 })
          .limit(10)
          .lean(),
      ]);

      const completedRow = summaryResult.find((r) => r._id === 'completed') || {
        count: 0,
        amount: 0,
      };
      const inProgressRow = summaryResult.find((r) => r._id === 'in_progress') || {
        count: 0,
        amount: 0,
      };

      return res.json({
        role: 'freelancer',
        totalEarnings: completedRow.amount,
        completedCount: completedRow.count,
        inProgressValue: inProgressRow.amount,
        inProgressCount: inProgressRow.count,
        monthlyBreakdown,
        recentCompleted,
      });
    }

    if (req.user.role === 'client') {
      const summaryResult = await Project.aggregate([
        { $match: { client: userId } },
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
            amount: { $sum: { $ifNull: ['$agreedAmount', '$budget'] } },
          },
        },
      ]);

      const mapStatus = (status) =>
        summaryResult.find((r) => r._id === status) || { count: 0, amount: 0 };

      return res.json({
        role: 'client',
        totalSpent: mapStatus('completed').amount,
        completedCount: mapStatus('completed').count,
        inProgressCount: mapStatus('in_progress').count,
        inProgressBudget: mapStatus('in_progress').amount,
        openCount: mapStatus('open').count,
        openBudget: mapStatus('open').amount,
      });
    }

    // Admin fallback
    const platformTotals = await Project.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          amount: { $sum: { $ifNull: ['$agreedAmount', '$budget'] } },
        },
      },
    ]);
    return res.json({ role: 'admin', platformTotals });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to generate earnings report' });
  }
});

// GET /api/reports/admin-overview
router.get('/admin-overview', protect, authorize('admin'), async (req, res) => {
  try {
    const [usersByRole, projectsByStatus, monthlyVolume, topClients] = await Promise.all([
      User.aggregate([
        {
          $group: {
            _id: '$role',
            count: { $sum: 1 },
            activeCount: { $sum: { $cond: ['$isActive', 1, 0] } },
          },
        },
      ]),
      Project.aggregate([
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
            totalValue: { $sum: { $ifNull: ['$agreedAmount', '$budget'] } },
          },
        },
      ]),
      Project.aggregate([
        { $match: { status: 'completed' } },
        {
          $group: {
            _id: {
              year: { $year: { $ifNull: ['$completedAt', '$updatedAt'] } },
              month: { $month: { $ifNull: ['$completedAt', '$updatedAt'] } },
            },
            volume: { $sum: { $ifNull: ['$agreedAmount', '$budget'] } },
            completedCount: { $sum: 1 },
          },
        },
        { $sort: { '_id.year': -1, '_id.month': -1 } },
        { $limit: 12 },
      ]),
      Project.aggregate([
        { $match: { status: 'completed' } },
        {
          $group: {
            _id: '$client',
            totalSpent: { $sum: { $ifNull: ['$agreedAmount', '$budget'] } },
            completedProjects: { $sum: 1 },
          },
        },
        { $sort: { totalSpent: -1 } },
        { $limit: 5 },
        {
          $lookup: {
            from: 'users',
            localField: '_id',
            foreignField: '_id',
            as: 'clientInfo',
          },
        },
        { $unwind: '$clientInfo' },
        {
          $project: {
            name: '$clientInfo.name',
            email: '$clientInfo.email',
            totalSpent: 1,
            completedProjects: 1,
          },
        },
      ]),
    ]);

    return res.json({
      usersByRole,
      projectsByStatus,
      monthlyVolume,
      topClients,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to generate admin overview' });
  }
});

module.exports = router;

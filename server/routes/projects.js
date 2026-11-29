const express = require('express');
const Project = require('../models/Project');
const Proposal = require('../models/Proposal');
const Review = require('../models/Review');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// GET /api/projects
router.get('/', async (req, res) => {
  try {
    const { status, search, skill, category, client, freelancer } = req.query;
    const filter = {};

    if (status && ['open', 'in_progress', 'completed'].includes(status)) {
      filter.status = status;
    }
    if (category && category !== 'all') {
      filter.category = category;
    }
    if (skill) {
      filter.skills = { $in: [new RegExp(skill, 'i')] };
    }
    if (client) {
      filter.client = client;
    }
    if (freelancer) {
      filter.selectedFreelancer = freelancer;
    }
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { skills: { $in: [new RegExp(search, 'i')] } },
      ];
    }

    const projects = await Project.find(filter)
      .populate('client', 'name email profile.location profile.title')
      .populate('selectedFreelancer', 'name email profile.title')
      .sort({ createdAt: -1 })
      .lean();

    const projectIds = projects.map((p) => p._id);
    const counts = await Proposal.aggregate([
      { $match: { project: { $in: projectIds } } },
      { $group: { _id: '$project', count: { $sum: 1 } } },
    ]);

    const countMap = new Map(counts.map((c) => [c._id.toString(), c.count]));
    const enriched = projects.map((p) => ({
      ...p,
      proposalCount: countMap.get(p._id.toString()) || 0,
    }));

    return res.json({ projects: enriched });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to fetch projects' });
  }
});

// GET /api/projects/:id
router.get('/:id', async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('client', 'name email profile.location profile.title')
      .populate('selectedFreelancer', 'name email profile.title profile.skills')
      .populate('acceptedProposal')
      .lean();

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    const [proposalCount, review] = await Promise.all([
      Proposal.countDocuments({ project: project._id }),
      Review.findOne({ project: project._id })
        .populate('client', 'name')
        .populate('freelancer', 'name')
        .lean(),
    ]);

    return res.json({
      project: { ...project, proposalCount },
      review: review || null,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to fetch project' });
  }
});

// POST /api/projects
router.post('/', protect, authorize('client', 'admin'), async (req, res) => {
  try {
    const { title, description, category, budget, skills, deadline } = req.body;

    if (!title || !description || !budget || !deadline) {
      return res.status(400).json({
        message: 'Title, description, budget, and deadline are required',
      });
    }

    const parsedSkills = Array.isArray(skills)
      ? skills.map((s) => s.trim()).filter(Boolean)
      : typeof skills === 'string'
      ? skills.split(',').map((s) => s.trim()).filter(Boolean)
      : [];

    if (parsedSkills.length === 0) {
      return res.status(400).json({ message: 'At least one skill is required' });
    }

    const project = await Project.create({
      client: req.user._id,
      title: title.trim(),
      description: description.trim(),
      category: category?.trim() || 'Web Development',
      budget: Number(budget),
      skills: parsedSkills,
      deadline: new Date(deadline),
    });

    const populated = await Project.findById(project._id).populate(
      'client',
      'name email profile.location'
    );

    return res.status(201).json({ project: populated });
  } catch (error) {
    return res.status(400).json({ message: error.message || 'Failed to create project' });
  }
});

// PUT /api/projects/:id
router.put('/:id', protect, authorize('client', 'admin'), async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (
      req.user.role !== 'admin' &&
      project.client.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: 'Not authorized to edit this project' });
    }

    if (project.status !== 'open') {
      return res
        .status(400)
        .json({ message: 'Only open projects can be edited' });
    }

    const { title, description, category, budget, skills, deadline } = req.body;
    if (title) project.title = title.trim();
    if (description) project.description = description.trim();
    if (category) project.category = category.trim();
    if (budget !== undefined) project.budget = Number(budget);
    if (deadline) project.deadline = new Date(deadline);
    if (skills !== undefined) {
      project.skills = Array.isArray(skills)
        ? skills.map((s) => s.trim()).filter(Boolean)
        : String(skills).split(',').map((s) => s.trim()).filter(Boolean);
    }

    await project.save();
    return res.json({ project });
  } catch (error) {
    return res.status(400).json({ message: error.message || 'Failed to update project' });
  }
});

// PATCH /api/projects/:id/complete
router.patch('/:id/complete', protect, authorize('client', 'admin'), async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (
      req.user.role !== 'admin' &&
      project.client.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: 'Not authorized to complete this project' });
    }

    if (project.status !== 'in_progress') {
      return res
        .status(400)
        .json({ message: 'Only in-progress projects can be marked completed' });
    }

    project.status = 'completed';
    project.completedAt = new Date();
    await project.save();

    const updated = await Project.findById(project._id)
      .populate('client', 'name email')
      .populate('selectedFreelancer', 'name email profile.title');

    return res.json({ project: updated });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to complete project' });
  }
});

// DELETE /api/projects/:id
router.delete('/:id', protect, authorize('client', 'admin'), async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (
      req.user.role !== 'admin' &&
      project.client.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: 'Not authorized to delete this project' });
    }

    if (project.status !== 'open' && req.user.role !== 'admin') {
      return res
        .status(400)
        .json({ message: 'Cannot delete a project that is already in progress or completed' });
    }

    await Proposal.deleteMany({ project: project._id });
    await Review.deleteMany({ project: project._id });
    await project.deleteOne();

    return res.json({ message: 'Project deleted successfully' });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to delete project' });
  }
});

module.exports = router;

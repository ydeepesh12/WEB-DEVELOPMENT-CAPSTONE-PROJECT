const express = require('express');
const Proposal = require('../models/Proposal');
const Project = require('../models/Project');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// POST /api/proposals
router.post('/', protect, authorize('freelancer'), async (req, res) => {
  try {
    const { projectId, coverLetter, bidAmount, deliveryDays } = req.body;

    if (!projectId || !coverLetter || !bidAmount || !deliveryDays) {
      return res.status(400).json({
        message: 'Project, cover letter, bid amount, and delivery days are required',
      });
    }

    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (project.status !== 'open') {
      return res.status(400).json({ message: 'This project is no longer accepting proposals' });
    }

    const existing = await Proposal.findOne({
      project: projectId,
      freelancer: req.user._id,
    });
    if (existing) {
      return res
        .status(409)
        .json({ message: 'You have already submitted a proposal for this project' });
    }

    const proposal = await Proposal.create({
      project: projectId,
      freelancer: req.user._id,
      coverLetter: coverLetter.trim(),
      bidAmount: Number(bidAmount),
      deliveryDays: Number(deliveryDays),
    });

    const populated = await Proposal.findById(proposal._id)
      .populate('freelancer', 'name email profile')
      .populate('project', 'title budget status');

    return res.status(201).json({ proposal: populated });
  } catch (error) {
    if (error.code === 11000) {
      return res
        .status(409)
        .json({ message: 'You have already submitted a proposal for this project' });
    }
    return res.status(400).json({ message: error.message || 'Failed to submit proposal' });
  }
});

// GET /api/proposals/my
router.get('/my', protect, authorize('freelancer'), async (req, res) => {
  try {
    const proposals = await Proposal.find({ freelancer: req.user._id })
      .populate({
        path: 'project',
        populate: { path: 'client', select: 'name email' },
      })
      .sort({ createdAt: -1 });

    return res.json({ proposals });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to fetch proposals' });
  }
});

// GET /api/proposals/project/:projectId
router.get('/project/:projectId', protect, async (req, res) => {
  try {
    const project = await Project.findById(req.params.projectId);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (req.user.role === 'freelancer') {
      const ownProposal = await Proposal.findOne({
        project: project._id,
        freelancer: req.user._id,
      }).populate('freelancer', 'name email profile');
      return res.json({ proposals: ownProposal ? [ownProposal] : [] });
    }

    if (
      req.user.role !== 'admin' &&
      project.client.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: 'Not authorized to view proposals for this project' });
    }

    const proposals = await Proposal.find({ project: project._id })
      .populate('freelancer', 'name email profile')
      .sort({ createdAt: -1 });

    return res.json({ proposals });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to fetch proposals' });
  }
});

// PATCH /api/proposals/:id/accept
router.patch('/:id/accept', protect, authorize('client', 'admin'), async (req, res) => {
  try {
    const proposal = await Proposal.findById(req.params.id);
    if (!proposal) {
      return res.status(404).json({ message: 'Proposal not found' });
    }

    const project = await Project.findById(proposal.project);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (
      req.user.role !== 'admin' &&
      project.client.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: 'Not authorized to accept proposals for this project' });
    }

    if (project.status !== 'open') {
      return res.status(400).json({ message: 'Project is already in progress or completed' });
    }

    proposal.status = 'accepted';
    await proposal.save();

    await Proposal.updateMany(
      { project: project._id, _id: { $ne: proposal._id } },
      { $set: { status: 'rejected' } }
    );

    project.status = 'in_progress';
    project.selectedFreelancer = proposal.freelancer;
    project.acceptedProposal = proposal._id;
    project.agreedAmount = proposal.bidAmount;
    await project.save();

    const updatedProject = await Project.findById(project._id)
      .populate('client', 'name email')
      .populate('selectedFreelancer', 'name email profile');

    return res.json({
      message: 'Proposal accepted and project moved to in progress',
      project: updatedProject,
      proposal,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to accept proposal' });
  }
});

module.exports = router;

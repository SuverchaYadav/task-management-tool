import express from 'express';
import Team from '../models/Team.js';
import User from '../models/User.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// All routes are protected
router.use(authenticate);

// @desc    Get user's teams
// @route   GET /api/teams
// @access  Private
router.get('/', async (req, res) => {
  try {
    const teams = await Team.find({
      $or: [
        { owner: req.user._id },
        { 'members.user': req.user._id }
      ],
      isActive: true
    })
      .populate('owner', 'name email avatar')
      .populate('members.user', 'name email avatar')
      .sort('-createdAt');

    res.json({
      success: true,
      count: teams.length,
      data: teams
    });
  } catch (error) {
    console.error('Get teams error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching teams'
    });
  }
});

// @desc    Get single team
// @route   GET /api/teams/:id
// @access  Private
router.get('/:id', async (req, res) => {
  try {
    const team = await Team.findById(req.params.id)
      .populate('owner', 'name email avatar')
      .populate('members.user', 'name email avatar');

    if (!team) {
      return res.status(404).json({
        success: false,
        message: 'Team not found'
      });
    }

    // Check if user is member or owner
    const isMember = team.members.some(
      member => member.user._id.toString() === req.user._id.toString()
    ) || team.owner._id.toString() === req.user._id.toString();

    if (!isMember) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    res.json({
      success: true,
      data: team
    });
  } catch (error) {
    console.error('Get team error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching team'
    });
  }
});

// @desc    Create new team
// @route   POST /api/teams
// @access  Private
router.post('/', async (req, res) => {
  try {
    const teamData = {
      ...req.body,
      owner: req.user._id,
      members: [{
        user: req.user._id,
        role: 'admin',
        joinedAt: new Date()
      }]
    };

    const team = await Team.create(teamData);
    await team.populate('owner', 'name email avatar');
    await team.populate('members.user', 'name email avatar');

    // Update user's teams array
    await User.findByIdAndUpdate(req.user._id, {
      $push: { teams: team._id }
    });

    res.status(201).json({
      success: true,
      message: 'Team created successfully',
      data: team
    });
  } catch (error) {
    console.error('Create team error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error creating team'
    });
  }
});

// @desc    Update team
// @route   PUT /api/teams/:id
// @access  Private
router.put('/:id', async (req, res) => {
  try {
    let team = await Team.findById(req.params.id);

    if (!team) {
      return res.status(404).json({
        success: false,
        message: 'Team not found'
      });
    }

    // Check if user is owner or admin
    const isOwner = team.owner.toString() === req.user._id.toString();
    const isAdmin = team.members.some(
      member => member.user.toString() === req.user._id.toString() && member.role === 'admin'
    );

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this team'
      });
    }

    team = await Team.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    )
      .populate('owner', 'name email avatar')
      .populate('members.user', 'name email avatar');

    res.json({
      success: true,
      message: 'Team updated successfully',
      data: team
    });
  } catch (error) {
    console.error('Update team error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error updating team'
    });
  }
});

// @desc    Join team by invite code
// @route   POST /api/teams/join/:inviteCode
// @access  Private
router.post('/join/:inviteCode', async (req, res) => {
  try {
    const team = await Team.findOne({ inviteCode: req.params.inviteCode });

    if (!team) {
      return res.status(404).json({
        success: false,
        message: 'Invalid invite code'
      });
    }

    // Check if user is already a member
    const isMember = team.members.some(
      member => member.user.toString() === req.user._id.toString()
    ) || team.owner.toString() === req.user._id.toString();

    if (isMember) {
      return res.status(400).json({
        success: false,
        message: 'You are already a member of this team'
      });
    }

    // Add user to team
    team.members.push({
      user: req.user._id,
      role: 'member',
      joinedAt: new Date()
    });

    await team.save();

    // Update user's teams array
    await User.findByIdAndUpdate(req.user._id, {
      $push: { teams: team._id }
    });

    await team.populate('owner', 'name email avatar');
    await team.populate('members.user', 'name email avatar');

    res.json({
      success: true,
      message: 'Successfully joined the team',
      data: team
    });
  } catch (error) {
    console.error('Join team error:', error);
    res.status(500).json({
      success: false,
      message: 'Error joining team'
    });
  }
});

// @desc    Remove member from team
// @route   DELETE /api/teams/:id/members/:userId
// @access  Private
router.delete('/:id/members/:userId', async (req, res) => {
  try {
    const team = await Team.findById(req.params.id);

    if (!team) {
      return res.status(404).json({
        success: false,
        message: 'Team not found'
      });
    }

    // Check if user is owner or admin
    const isOwner = team.owner.toString() === req.user._id.toString();
    const isAdmin = team.members.some(
      member => member.user.toString() === req.user._id.toString() && member.role === 'admin'
    );

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to remove members'
      });
    }

    // Remove member
    team.members = team.members.filter(
      member => member.user.toString() !== req.params.userId
    );

    await team.save();

    // Update user's teams array
    await User.findByIdAndUpdate(req.params.userId, {
      $pull: { teams: team._id }
    });

    res.json({
      success: true,
      message: 'Member removed successfully'
    });
  } catch (error) {
    console.error('Remove member error:', error);
    res.status(500).json({
      success: false,
      message: 'Error removing member'
    });
  }
});

export default router;

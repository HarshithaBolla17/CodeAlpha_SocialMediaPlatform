const User = require('../models/User');
const Post = require('../models/Post');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');

// @route GET /api/users/search?q=
exports.searchUsers = async (req, res) => {
  try {
    const q = (req.query.q || '').trim();
    if (!q) return res.json({ users: [] });

    const regex = new RegExp(q, 'i');
    const users = await User.find({
      $or: [{ username: regex }, { name: regex }],
    })
      .select('username name avatar bio followers')
      .limit(20);

    res.json({ users });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route GET /api/users/:username
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findOne({ username: req.params.username.toLowerCase() });
    if (!user) return res.status(404).json({ message: 'User not found' });

    const postCount = await Post.countDocuments({ user: user._id });

    res.json({
      user: user.toSafeObject(),
      postCount,
      isFollowing: req.user ? user.followers.some((f) => f.toString() === req.user._id.toString()) : false,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route PUT /api/users/profile
exports.updateProfile = async (req, res) => {
  try {
    const { name, username, bio } = req.body;
    const user = req.user;

    if (username && username.toLowerCase() !== user.username) {
      const taken = await User.findOne({ username: username.toLowerCase() });
      if (taken) return res.status(400).json({ message: 'Username is already taken' });
      user.username = username.toLowerCase();
    }

    if (name) user.name = name;
    if (bio !== undefined) user.bio = bio;

    if (req.file) {
      // remove old avatar file if it exists locally
      if (user.avatar) {
        const oldPath = path.join(__dirname, '..', user.avatar);
        fs.unlink(oldPath, () => {});
      }
      user.avatar = `/uploads/avatars/${req.file.filename}`;
    }

    await user.save();
    res.json({ user: user.toSafeObject() });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route PUT /api/users/password
exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Please provide current and new password' });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ message: 'New password must be at least 6 characters' });
    }

    const user = req.user;
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Current password is incorrect' });

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    await user.save();

    res.json({ message: 'Password updated successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route POST /api/users/:id/follow
exports.followUser = async (req, res) => {
  try {
    const targetId = req.params.id;
    if (targetId === req.user._id.toString()) {
      return res.status(400).json({ message: "You can't follow yourself" });
    }

    const target = await User.findById(targetId);
    if (!target) return res.status(404).json({ message: 'User not found' });

    const alreadyFollowing = target.followers.some((f) => f.toString() === req.user._id.toString());
    if (alreadyFollowing) {
      return res.status(400).json({ message: 'Already following this user' });
    }

    target.followers.push(req.user._id);
    req.user.following.push(target._id);

    await target.save();
    await req.user.save();

    res.json({ message: 'Followed successfully', isFollowing: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route POST /api/users/:id/unfollow
exports.unfollowUser = async (req, res) => {
  try {
    const targetId = req.params.id;
    const target = await User.findById(targetId);
    if (!target) return res.status(404).json({ message: 'User not found' });

    target.followers = target.followers.filter((f) => f.toString() !== req.user._id.toString());
    req.user.following = req.user.following.filter((f) => f.toString() !== target._id.toString());

    await target.save();
    await req.user.save();

    res.json({ message: 'Unfollowed successfully', isFollowing: false });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route GET /api/users/:id/followers
exports.getFollowers = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).populate('followers', 'username name avatar bio');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ followers: user.followers });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route GET /api/users/:id/following
exports.getFollowing = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).populate('following', 'username name avatar bio');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ following: user.following });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route GET /api/users/suggestions
exports.getSuggestions = async (req, res) => {
  try {
    const user = req.user;
    const excludeIds = [user._id, ...user.following];
    const suggestions = await User.find({ _id: { $nin: excludeIds } })
      .select('username name avatar bio')
      .limit(8);
    res.json({ users: suggestions });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

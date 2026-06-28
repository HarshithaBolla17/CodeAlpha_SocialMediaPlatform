const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { uploadAvatar } = require('../middleware/upload');
const {
  searchUsers,
  getProfile,
  updateProfile,
  changePassword,
  followUser,
  unfollowUser,
  getFollowers,
  getFollowing,
  getSuggestions,
} = require('../controllers/userController');

// Optional-auth middleware for profile viewing (so isFollowing works for logged in users)
const optionalAuth = async (req, res, next) => {
  const header = req.header('Authorization');
  if (!header || !header.startsWith('Bearer ')) return next();
  try {
    const jwt = require('jsonwebtoken');
    const User = require('../models/User');
    const decoded = jwt.verify(header.replace('Bearer ', ''), process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    if (user) req.user = user;
  } catch (e) {
    // ignore invalid token for optional auth
  }
  next();
};

router.get('/search', auth, searchUsers);
router.get('/suggestions', auth, getSuggestions);
router.put('/profile', auth, uploadAvatar.single('avatar'), updateProfile);
router.put('/password', auth, changePassword);
router.get('/:id/followers', getFollowers);
router.get('/:id/following', getFollowing);
router.post('/:id/follow', auth, followUser);
router.post('/:id/unfollow', auth, unfollowUser);
router.get('/:username', optionalAuth, getProfile);

module.exports = router;

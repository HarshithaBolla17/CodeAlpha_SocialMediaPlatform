const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { uploadStory } = require('../middleware/upload');
const {
  createStory,
  getStoriesFeed,
  getUserStories,
  viewStory,
  deleteStory,
} = require('../controllers/storyController');

router.post('/', auth, uploadStory.single('image'), createStory);
router.get('/feed', auth, getStoriesFeed);
router.get('/user/:userId', auth, getUserStories);
router.post('/:id/view', auth, viewStory);
router.delete('/:id', auth, deleteStory);

module.exports = router;

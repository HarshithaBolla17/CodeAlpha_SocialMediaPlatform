const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { uploadPost } = require('../middleware/upload');
const {
  createPost,
  getFeed,
  getUserPosts,
  getPost,
  updatePost,
  deletePost,
  toggleLike,
  addComment,
  deleteComment,
} = require('../controllers/postController');

router.post('/', auth, uploadPost.single('image'), createPost);
router.get('/feed', auth, getFeed);
router.get('/user/:userId', getUserPosts);
router.get('/:id', getPost);
router.put('/:id', auth, uploadPost.single('image'), updatePost);
router.delete('/:id', auth, deletePost);
router.post('/:id/like', auth, toggleLike);
router.post('/:id/comment', auth, addComment);
router.delete('/:id/comment/:commentId', auth, deleteComment);

module.exports = router;

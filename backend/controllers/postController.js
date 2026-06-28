const Post = require('../models/Post');
const User = require('../models/User');
const fs = require('fs');
const path = require('path');

const populateOpts = [
  { path: 'user', select: 'username name avatar' },
  { path: 'comments.user', select: 'username name avatar' },
];

// @route POST /api/posts
exports.createPost = async (req, res) => {
  try {
    const { caption } = req.body;
    if (!req.file && !caption) {
      return res.status(400).json({ message: 'Post must have an image or caption' });
    }

    const post = await Post.create({
      user: req.user._id,
      caption: caption || '',
      image: req.file ? `/uploads/posts/${req.file.filename}` : '',
    });

    const populated = await Post.findById(post._id).populate(populateOpts);
    res.status(201).json({ post: populated });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route GET /api/posts/feed  (posts from self + following, fallback to all if none)
exports.getFeed = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const ids = [req.user._id, ...req.user.following];

    let posts = await Post.find({ user: { $in: ids } })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate(populateOpts);

    // If user follows nobody and has no posts, show discovery feed of everyone
    if (posts.length === 0 && page === 1 && req.user.following.length === 0) {
      posts = await Post.find({})
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate(populateOpts);
    }

    res.json({ posts, page, hasMore: posts.length === limit });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route GET /api/posts/user/:userId
exports.getUserPosts = async (req, res) => {
  try {
    const posts = await Post.find({ user: req.params.userId })
      .sort({ createdAt: -1 })
      .populate(populateOpts);
    res.json({ posts });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route GET /api/posts/:id
exports.getPost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id).populate(populateOpts);
    if (!post) return res.status(404).json({ message: 'Post not found' });
    res.json({ post });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route PUT /api/posts/:id
exports.updatePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });
    if (post.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to edit this post' });
    }

    if (req.body.caption !== undefined) post.caption = req.body.caption;

    if (req.file) {
      if (post.image) {
        const oldPath = path.join(__dirname, '..', post.image);
        fs.unlink(oldPath, () => {});
      }
      post.image = `/uploads/posts/${req.file.filename}`;
    }

    await post.save();
    const populated = await Post.findById(post._id).populate(populateOpts);
    res.json({ post: populated });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route DELETE /api/posts/:id
exports.deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });
    if (post.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this post' });
    }

    if (post.image) {
      const imgPath = path.join(__dirname, '..', post.image);
      fs.unlink(imgPath, () => {});
    }

    await post.deleteOne();
    res.json({ message: 'Post deleted successfully', postId: req.params.id });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route POST /api/posts/:id/like
exports.toggleLike = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    const alreadyLiked = post.likes.some((u) => u.toString() === req.user._id.toString());

    if (alreadyLiked) {
      post.likes = post.likes.filter((u) => u.toString() !== req.user._id.toString());
    } else {
      post.likes.push(req.user._id);
    }

    await post.save();
    res.json({ likes: post.likes, liked: !alreadyLiked });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route POST /api/posts/:id/comment
exports.addComment = async (req, res) => {
  try {
    const { text } = req.body;
    if (!text || !text.trim()) {
      return res.status(400).json({ message: 'Comment text is required' });
    }

    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    post.comments.push({ user: req.user._id, text: text.trim() });
    await post.save();

    const populated = await Post.findById(post._id).populate(populateOpts);
    res.status(201).json({ comments: populated.comments });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route DELETE /api/posts/:id/comment/:commentId
exports.deleteComment = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    const comment = post.comments.id(req.params.commentId);
    if (!comment) return res.status(404).json({ message: 'Comment not found' });

    const isCommentOwner = comment.user.toString() === req.user._id.toString();
    const isPostOwner = post.user.toString() === req.user._id.toString();
    if (!isCommentOwner && !isPostOwner) {
      return res.status(403).json({ message: 'Not authorized to delete this comment' });
    }

    comment.deleteOne();
    await post.save();

    res.json({ message: 'Comment deleted', commentId: req.params.commentId });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

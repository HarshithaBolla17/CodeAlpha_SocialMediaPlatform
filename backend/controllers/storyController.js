const Story = require('../models/Story');
const User = require('../models/User');

// @route POST /api/stories
exports.createStory = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'Story image is required' });

    const story = await Story.create({
      user: req.user._id,
      image: `/uploads/stories/${req.file.filename}`,
      caption: req.body.caption || '',
    });

    const populated = await Story.findById(story._id).populate('user', 'username name avatar');
    res.status(201).json({ story: populated });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route GET /api/stories/feed -> grouped by user (self + following)
exports.getStoriesFeed = async (req, res) => {
  try {
    const ids = [req.user._id, ...req.user.following];

    const stories = await Story.find({ user: { $in: ids } })
      .sort({ createdAt: -1 })
      .populate('user', 'username name avatar');

    // group by user
    const grouped = {};
    for (const story of stories) {
      const uid = story.user._id.toString();
      if (!grouped[uid]) {
        grouped[uid] = {
          user: story.user,
          stories: [],
          hasUnseen: false,
        };
      }
      grouped[uid].stories.push(story);
      const seen = story.viewers.some((v) => v.toString() === req.user._id.toString());
      if (!seen) grouped[uid].hasUnseen = true;
    }

    // sort: own first, then unseen, then seen
    const result = Object.values(grouped).sort((a, b) => {
      if (a.user._id.toString() === req.user._id.toString()) return -1;
      if (b.user._id.toString() === req.user._id.toString()) return 1;
      return b.hasUnseen - a.hasUnseen;
    });

    res.json({ storyGroups: result });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route GET /api/stories/user/:userId
exports.getUserStories = async (req, res) => {
  try {
    const stories = await Story.find({ user: req.params.userId })
      .sort({ createdAt: 1 })
      .populate('user', 'username name avatar');
    res.json({ stories });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route POST /api/stories/:id/view
exports.viewStory = async (req, res) => {
  try {
    const story = await Story.findById(req.params.id);
    if (!story) return res.status(404).json({ message: 'Story not found' });

    const alreadyViewed = story.viewers.some((v) => v.toString() === req.user._id.toString());
    if (!alreadyViewed) {
      story.viewers.push(req.user._id);
      await story.save();
    }

    res.json({ message: 'Story marked as viewed' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route DELETE /api/stories/:id
exports.deleteStory = async (req, res) => {
  try {
    const story = await Story.findById(req.params.id);
    if (!story) return res.status(404).json({ message: 'Story not found' });
    if (story.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this story' });
    }
    await story.deleteOne();
    res.json({ message: 'Story deleted', storyId: req.params.id });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

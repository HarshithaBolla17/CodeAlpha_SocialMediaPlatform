/**
 * Removes the 5 demo users (ava, liam, sofia, noah, maya) and all their posts.
 * Use this before re-running seed.js if you want fresh demo data with images.
 * Run with: node unseed.js   (from the backend folder)
 */
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Post = require('./models/Post');

const demoUsernames = ['ava', 'liam', 'sofia', 'noah', 'maya'];

const unseed = async () => {
  await connectDB();
  console.log('Connected. Removing old demo data...\n');

  const users = await User.find({ username: { $in: demoUsernames } });
  const userIds = users.map((u) => u._id);

  const postResult = await Post.deleteMany({ user: { $in: userIds } });
  console.log(`Removed ${postResult.deletedCount} post(s).`);

  // Also remove them from other users' followers/following lists
  await User.updateMany({}, { $pull: { followers: { $in: userIds }, following: { $in: userIds } } });

  const userResult = await User.deleteMany({ username: { $in: demoUsernames } });
  console.log(`Removed ${userResult.deletedCount} user(s).`);

  console.log('\nDone. Now run: npm run seed');
  await mongoose.connection.close();
  process.exit(0);
};

unseed().catch((err) => {
  console.error('Unseed failed:', err);
  process.exit(1);
});

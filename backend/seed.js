/**
 * LoopSpace demo data seeder (with real images).
 * Creates demo users with avatar photos, follow relationships,
 * and posts with real photos — so the app looks fully populated.
 *
 * Run with: npm run seed   (from the backend folder)
 * Safe to run multiple times — skips users/posts that already exist.
 * Requires internet access (downloads free stock photos from picsum.photos).
 */
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const https = require('https');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('./config/db');
const User = require('./models/User');
const Post = require('./models/Post');

const AVATAR_DIR = path.join(__dirname, 'uploads', 'avatars');
const POST_DIR = path.join(__dirname, 'uploads', 'posts');
[AVATAR_DIR, POST_DIR].forEach((dir) => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

const demoUsers = [
  { name: 'Ava Martinez', username: 'ava', email: 'ava@demo.com', bio: 'Coffee, code, and sunsets ☕️', seed: 'ava-face' },
  { name: 'Liam Chen', username: 'liam', email: 'liam@demo.com', bio: 'Photographer | traveler', seed: 'liam-face' },
  { name: 'Sofia Rossi', username: 'sofia', email: 'sofia@demo.com', bio: 'Designing things people love', seed: 'sofia-face' },
  { name: 'Noah Patel', username: 'noah', email: 'noah@demo.com', bio: 'Runner. Builder. Dog dad.', seed: 'noah-face' },
  { name: 'Maya Johnson', username: 'maya', email: 'maya@demo.com', bio: 'Music + late night thoughts', seed: 'maya-face' },
];

const samplePostsByUser = {
  ava: [
    { caption: 'Sunset never disappoints 🌅', seed: 'ava-post-1' },
    { caption: 'Third cup of coffee and counting', seed: 'ava-post-2' },
  ],
  liam: [
    { caption: "Caught this view on this morning's hike", seed: 'liam-post-1' },
    { caption: 'New lens, same eye for light', seed: 'liam-post-2' },
  ],
  sofia: [
    { caption: 'Redesigned my whole portfolio this weekend', seed: 'sofia-post-1' },
    { caption: 'Minimalism is hard to get right', seed: 'sofia-post-2' },
  ],
  noah: [
    { caption: '5am run, worth it every time', seed: 'noah-post-1' },
    { caption: "My dog thinks he's helping me code", seed: 'noah-post-2' },
  ],
  maya: [
    { caption: 'New playlist just dropped', seed: 'maya-post-1' },
    { caption: 'Late night thoughts hit different', seed: 'maya-post-2' },
  ],
};

const PASSWORD = 'Demo@123';

// Downloads an image from a URL to a local file path. Follows redirects.
const downloadImage = (url, destPath) =>
  new Promise((resolve, reject) => {
    const request = (currentUrl, redirectsLeft) => {
      https
        .get(currentUrl, (res) => {
          if ([301, 302, 303, 307, 308].includes(res.statusCode) && res.headers.location && redirectsLeft > 0) {
            res.resume();
            request(res.headers.location, redirectsLeft - 1);
            return;
          }
          if (res.statusCode !== 200) {
            res.resume();
            reject(new Error(`Failed to download ${currentUrl}: status ${res.statusCode}`));
            return;
          }
          const fileStream = fs.createWriteStream(destPath);
          res.pipe(fileStream);
          fileStream.on('finish', () => fileStream.close(resolve));
          fileStream.on('error', reject);
        })
        .on('error', reject);
    };
    request(url, 5);
  });

const seed = async () => {
  await connectDB();
  console.log('Connected. Seeding demo data with real images...\n');

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(PASSWORD, salt);

  const createdUsers = [];

  for (const u of demoUsers) {
    let user = await User.findOne({ username: u.username });

    if (user) {
      console.log(`User '${u.username}' already exists, skipping creation.`);
    } else {
      let avatarPath = '';
      try {
        const filename = `${u.username}-${Date.now()}.jpg`;
        const fullPath = path.join(AVATAR_DIR, filename);
        await downloadImage(`https://picsum.photos/seed/${u.seed}/400/400`, fullPath);
        avatarPath = `/uploads/avatars/${filename}`;
        console.log(`Downloaded avatar for ${u.username}`);
      } catch (err) {
        console.log(`Could not download avatar for ${u.username} (${err.message}), continuing without it.`);
      }

      user = await User.create({
        name: u.name,
        username: u.username,
        email: u.email,
        password: hashedPassword,
        bio: u.bio,
        avatar: avatarPath,
      });
      console.log(`Created user: ${u.username} (password: ${PASSWORD})`);
    }
    createdUsers.push(user);
  }

  console.log('');

  // Make everyone follow everyone else (small demo network)
  for (const user of createdUsers) {
    const others = createdUsers.filter((u) => u._id.toString() !== user._id.toString());
    for (const other of others) {
      const alreadyFollowing = user.following.some((id) => id.toString() === other._id.toString());
      if (!alreadyFollowing) {
        user.following.push(other._id);
        other.followers.push(user._id);
      }
    }
  }
  for (const user of createdUsers) {
    await user.save();
  }
  console.log('Follow relationships set up.\n');

  // Create posts per user with real downloaded images
  for (const user of createdUsers) {
    const existingCount = await Post.countDocuments({ user: user._id });
    if (existingCount > 0) {
      console.log(`User '${user.username}' already has posts, skipping.`);
      continue;
    }
    const postsForUser = samplePostsByUser[user.username] || [{ caption: 'Hello from LoopSpace!', seed: `${user.username}-default` }];

    for (const p of postsForUser) {
      let imagePath = '';
      try {
        const filename = `${p.seed}-${Date.now()}.jpg`;
        const fullPath = path.join(POST_DIR, filename);
        await downloadImage(`https://picsum.photos/seed/${p.seed}/800/800`, fullPath);
        imagePath = `/uploads/posts/${filename}`;
      } catch (err) {
        console.log(`Could not download image for a post by ${user.username} (${err.message}), continuing without it.`);
      }
      await Post.create({ user: user._id, caption: p.caption, image: imagePath });
    }
    console.log(`Created ${postsForUser.length} post(s) with images for ${user.username}`);
  }

  console.log('\nSeed complete!');
  console.log('Demo accounts (all use the same password):');
  demoUsers.forEach((u) => console.log(`  username: ${u.username}  |  password: ${PASSWORD}`));
  console.log('\nLog in as any of them, or log into your own account and search for "ava", "liam", etc. to follow them.');

  await mongoose.connection.close();
  process.exit(0);
};

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});

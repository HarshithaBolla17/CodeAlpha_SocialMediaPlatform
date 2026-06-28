const multer = require('multer');
const path = require('path');
const fs = require('fs');

const makeStorage = (subfolder) => {
  const dir = path.join(__dirname, '..', 'uploads', subfolder);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  return multer.diskStorage({
    destination: (req, file, cb) => cb(null, dir),
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
      cb(null, unique);
    },
  });
};

const fileFilter = (req, file, cb) => {
  const allowed = /jpeg|jpg|png|gif|webp/;
  const ext = allowed.test(path.extname(file.originalname).toLowerCase());
  const mime = allowed.test(file.mimetype);
  if (ext && mime) return cb(null, true);
  cb(new Error('Only image files (jpg, jpeg, png, gif, webp) are allowed'));
};

const limits = { fileSize: 8 * 1024 * 1024 }; // 8MB

const uploadAvatar = multer({ storage: makeStorage('avatars'), fileFilter, limits });
const uploadPost = multer({ storage: makeStorage('posts'), fileFilter, limits });
const uploadStory = multer({ storage: makeStorage('stories'), fileFilter, limits });

module.exports = { uploadAvatar, uploadPost, uploadStory };

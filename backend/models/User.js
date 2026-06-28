const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      minlength: 3,
      maxlength: 30,
      lowercase: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 50,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
    },
    bio: {
      type: String,
      default: '',
      maxlength: 160,
    },
    avatar: {
      type: String,
      default: '',
    },
    coverPhoto: {
      type: String,
      default: '',
    },
    followers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    following: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true }
);

UserSchema.index({ username: 'text', name: 'text' });

UserSchema.methods.toSafeObject = function () {
  return {
    _id: this._id,
    username: this.username,
    name: this.name,
    email: this.email,
    bio: this.bio,
    avatar: this.avatar,
    coverPhoto: this.coverPhoto,
    followers: this.followers,
    following: this.following,
    createdAt: this.createdAt,
  };
};

module.exports = mongoose.model('User', UserSchema);

const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 60,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 120,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    role: {
      type: String,
      enum: ['fan', 'admin'],
      default: 'fan',
    },
    profileImage: {
      type: String,
      default: '/cricket/player-2.webp',
    },
    favoriteTeam: {
      type: String,
      default: 'IND',
    },
  },
  { timestamps: true }
);

userSchema.methods.toSafeJSON = function () {
  return {
    id: this._id.toString(),
    name: this.name,
    email: this.email,
    role: this.role,
    profileImage: this.profileImage,
    favoriteTeam: this.favoriteTeam,
    createdAt: this.createdAt,
  };
};

module.exports = mongoose.model('User', userSchema);

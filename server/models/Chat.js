const mongoose = require('mongoose');

const chatSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    matchId: { type: String, required: true, index: true },
    username: { type: String, required: true, trim: true },
    profileImage: { type: String, default: '/cricket/player-2.webp' },
    text: { type: String, required: true, trim: true, maxlength: 500 },
  },
  { timestamps: true }
);

chatSchema.index({ matchId: 1, createdAt: -1 });

module.exports = mongoose.model('Chat', chatSchema);

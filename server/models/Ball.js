const mongoose = require('mongoose');

const ballSchema = new mongoose.Schema(
  {
    matchId: { type: String, required: true, index: true },
    seq: { type: Number, required: true },
    innings: { type: Number, required: true, min: 1, max: 2 },
    over: { type: Number, required: true, min: 1 },
    ball: { type: Number, required: true, min: 1, max: 6 },
    batsman: { type: String, required: true },
    bowler: { type: String, required: true },
    runs: { type: Number, default: 0, min: 0 },
    extras: { type: Number, default: 0, min: 0 },
    extraType: {
      type: String,
      enum: ['none', 'wide', 'noball', 'bye', 'legbye'],
      default: 'none',
    },
    wicket: { type: Boolean, default: false },
    legalDelivery: { type: Boolean, default: true },
    commentary: { type: String, default: '' },
    scoreSnapshot: { type: Number, default: 0 },
    wicketsSnapshot: { type: Number, default: 0 },
    oversSnapshot: { type: String, default: '0.0' },
    runRateSnapshot: { type: Number, default: 0 },
  },
  { timestamps: true }
);

ballSchema.index({ matchId: 1, seq: 1 }, { unique: true });
ballSchema.index({ matchId: 1, innings: 1, over: 1 });

module.exports = mongoose.model('Ball', ballSchema);

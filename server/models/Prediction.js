const mongoose = require('mongoose');

const predictionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    matchId: { type: String, required: true, index: true },
    innings: { type: Number, required: true, min: 1, max: 2 },
    over: { type: Number, required: true, min: 1 },
    bucket: {
      type: String,
      enum: ['0-5', '6-10', '11+'],
      required: true,
    },
    actualRuns: { type: Number, default: null },
    points: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ['pending', 'settled', 'void'],
      default: 'pending',
    },
  },
  { timestamps: true }
);

predictionSchema.index(
  { userId: 1, matchId: 1, innings: 1, over: 1 },
  { unique: true }
);

module.exports = mongoose.model('Prediction', predictionSchema);

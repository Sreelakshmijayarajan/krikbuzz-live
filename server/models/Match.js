const mongoose = require('mongoose');

const matchSchema = new mongoose.Schema(
  {
    matchId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    series: { type: String, default: 'Krikbuzz Live Series' },
    format: { type: String, enum: ['T20', 'ODI', 'TEST'], default: 'T20' },
    team1: { type: String, required: true },
    team2: { type: String, required: true },
    team1Logo: { type: String, default: '/cricket/in.svg' },
    team2Logo: { type: String, default: '/cricket/au.svg' },
    venue: { type: String, required: true },
    status: {
      type: String,
      enum: ['live', 'upcoming', 'completed'],
      default: 'live',
      index: true,
    },
    currentInnings: { type: Number, default: 1, min: 1, max: 2 },
    currentOver: { type: Number, default: 0 },
    currentScore: { type: Number, default: 0 },
    wickets: { type: Number, default: 0 },
    legalBalls: { type: Number, default: 0 },
    extras: { type: Number, default: 0 },
    target: { type: Number, default: null },
    firstInningsScore: { type: Number, default: 0 },
    striker: { type: String, default: 'R. Sharma' },
    nonStriker: { type: String, default: 'V. Kohli' },
    currentBowler: { type: String, default: 'P. Cummins' },
    maxOvers: { type: Number, default: 20 },
    lastSeq: { type: Number, default: 0 },
    simulatorRunning: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Match', matchSchema);

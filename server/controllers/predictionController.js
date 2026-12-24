const Match = require('../models/Match');
const Prediction = require('../models/Prediction');
const { BUCKETS } = require('../services/scoreService');
const { getLeaderboard } = require('../services/predictionService');

async function submitPrediction(req, res, next) {
  try {
    const matchId = req.params.id;
    const innings = Number(req.body.innings);
    const over = Number(req.body.over);
    const bucket = String(req.body.bucket || '').trim();

    if (![1, 2].includes(innings)) {
      return res.status(400).json({ error: 'Innings must be 1 or 2.' });
    }
    if (!Number.isInteger(over) || over < 1) {
      return res.status(400).json({ error: 'Over must be a positive integer.' });
    }
    if (!BUCKETS.includes(bucket)) {
      return res.status(400).json({ error: `Bucket must be one of: ${BUCKETS.join(', ')}` });
    }

    const match = await Match.findOne({ matchId });
    if (!match) {
      return res.status(404).json({ error: 'Match not found.' });
    }

    // Lock predictions once the over has already started or innings passed
    const currentOverStarted = Math.floor((match.legalBalls || 0) / 6) + 1;
    if (innings < match.currentInnings || (innings === match.currentInnings && over <= currentOverStarted)) {
      return res.status(409).json({
        error: `Predictions for innings ${innings}, over ${over} are locked.`,
      });
    }

    const existing = await Prediction.findOne({
      userId: req.user._id,
      matchId,
      innings,
      over,
    });
    if (existing) {
      return res.status(409).json({
        error: 'You have already submitted a prediction for this over.',
      });
    }

    const prediction = await Prediction.create({
      userId: req.user._id,
      matchId,
      innings,
      over,
      bucket,
      status: 'pending',
    });

    res.status(201).json({ prediction });
  } catch (err) {
    next(err);
  }
}

async function listLeaderboard(req, res, next) {
  try {
    const leaderboard = await getLeaderboard(req.params.id);
    res.json({ leaderboard });
  } catch (err) {
    next(err);
  }
}

module.exports = { submitPrediction, listLeaderboard };

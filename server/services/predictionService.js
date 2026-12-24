const Prediction = require('../models/Prediction');
const Ball = require('../models/Ball');
const { scorePrediction } = require('./scoreService');

async function settleOverPredictions(matchId, innings, over) {
  const pending = await Prediction.find({ matchId, innings, over, status: 'pending' });
  if (pending.length === 0) return [];

  const overBalls = await Ball.find({ matchId, innings, over });
  const actualRuns = overBalls.reduce((sum, b) => sum + (b.runs || 0) + (b.extras || 0), 0);

  const updates = [];
  for (const pred of pending) {
    pred.actualRuns = actualRuns;
    pred.points = scorePrediction(pred.bucket, actualRuns);
    pred.status = 'settled';
    await pred.save();
    updates.push(pred);
  }
  return updates;
}

async function getLeaderboard(matchId) {
  const pipeline = [
    { $match: { matchId, status: 'settled' } },
    {
      $group: {
        _id: '$userId',
        totalPoints: { $sum: '$points' },
        correctPredictions: {
          $sum: { $cond: [{ $eq: ['$points', 10] }, 1, 0] },
        },
        totalPredictions: { $sum: 1 },
      },
    },
    { $sort: { totalPoints: -1, correctPredictions: -1 } },
    {
      $lookup: {
        from: 'users',
        localField: '_id',
        foreignField: '_id',
        as: 'user',
      },
    },
    { $unwind: '$user' },
    {
      $project: {
        _id: 0,
        userId: '$_id',
        name: '$user.name',
        profileImage: '$user.profileImage',
        totalPoints: 1,
        correctPredictions: 1,
        totalPredictions: 1,
      },
    },
  ];

  const rows = await Prediction.aggregate(pipeline);
  return rows.map((row, idx) => ({
    rank: idx + 1,
    ...row,
  }));
}

module.exports = { settleOverPredictions, getLeaderboard };

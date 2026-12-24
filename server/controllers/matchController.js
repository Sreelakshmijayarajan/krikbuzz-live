const Match = require('../models/Match');
const Ball = require('../models/Ball');
const { buildScoreboard } = require('../services/scoreService');

async function listMatches(req, res, next) {
  try {
    const matches = await Match.find().sort({ status: 1, updatedAt: -1 });
    res.json({ matches: matches.map(buildScoreboard) });
  } catch (err) {
    next(err);
  }
}

async function getMatch(req, res, next) {
  try {
    const match = await Match.findOne({ matchId: req.params.id });
    if (!match) {
      return res.status(404).json({ error: 'Match not found.' });
    }
    res.json({ match: buildScoreboard(match) });
  } catch (err) {
    next(err);
  }
}

async function getMatchBalls(req, res, next) {
  try {
    const matchId = req.params.id;
    const rawSince = req.query.since;
    const since = rawSince !== undefined ? Number(rawSince) : 0;

    if (!Number.isFinite(since) || since < 0) {
      return res.status(400).json({ error: 'Invalid "since" query parameter.' });
    }

    const balls = await Ball.find({
      matchId,
      seq: { $gt: Math.floor(since) },
    }).sort({ seq: 1 });

    res.json({
      balls: balls.map((b) => ({
        seq: b.seq,
        innings: b.innings,
        over: b.over,
        ball: b.ball,
        batsman: b.batsman,
        bowler: b.bowler,
        runs: b.runs,
        extras: b.extras,
        extraType: b.extraType,
        wicket: b.wicket,
        legalDelivery: b.legalDelivery,
        commentary: b.commentary,
        score: b.scoreSnapshot,
        wickets: b.wicketsSnapshot,
        overs: b.oversSnapshot,
        runRate: b.runRateSnapshot,
        createdAt: b.createdAt,
      })),
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { listMatches, getMatch, getMatchBalls };

const Match = require('../models/Match');
const Ball = require('../models/Ball');
const { buildScoreboard } = require('../services/scoreService');
const { askTheMatch } = require('../services/aiService');

async function ask(req, res, next) {
  try {
    const matchId = req.params.id;
    const question = String(req.body.question || '').trim();

    if (!question) {
      return res.status(400).json({ error: 'Question cannot be empty.' });
    }
    if (question.length > 400) {
      return res.status(400).json({ error: 'Question must be 400 characters or fewer.' });
    }

    const match = await Match.findOne({ matchId });
    if (!match) {
      return res.status(404).json({ error: 'Match not found.' });
    }

    // Aggregate actual batting and bowling stats from MongoDB
    const balls = await Ball.find({ matchId, innings: match.currentInnings });
    const battingMap = {};
    const bowlingMap = {};

    for (const b of balls) {
      if (!battingMap[b.batsman]) {
        battingMap[b.batsman] = { name: b.batsman, runs: 0, balls: 0, fours: 0, sixes: 0 };
      }
      battingMap[b.batsman].runs += b.runs || 0;
      if (b.legalDelivery) battingMap[b.batsman].balls += 1;
      if (b.runs === 4) battingMap[b.batsman].fours += 1;
      if (b.runs === 6) battingMap[b.batsman].sixes += 1;

      if (!bowlingMap[b.bowler]) {
        bowlingMap[b.bowler] = { name: b.bowler, runs: 0, wickets: 0, legalBalls: 0 };
      }
      bowlingMap[b.bowler].runs += (b.runs || 0) + (b.extras || 0);
      if (b.wicket) bowlingMap[b.bowler].wickets += 1;
      if (b.legalDelivery) bowlingMap[b.bowler].legalBalls += 1;
    }

    const batters = Object.values(battingMap).sort((a, b) => b.runs - a.runs);
    const bowlers = Object.values(bowlingMap).sort((a, b) => b.wickets - a.wickets);

    const board = buildScoreboard(match);
    const facts = {
      ...board,
      topScorer: batters[0] || null,
      battingStats: batters.slice(0, 6),
      bowlingStats: bowlers.slice(0, 6),
      totalStoredDeliveries: balls.length,
    };

    const answer = await askTheMatch(question, facts);
    res.json({ answer });
  } catch (err) {
    next(err);
  }
}

module.exports = { ask };

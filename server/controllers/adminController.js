const Match = require('../models/Match');
const {
  ensureDemoMatch,
  startSimulator,
  stopSimulator,
  generateNextBall,
  isSimulatorRunning,
} = require('../simulator/ballSimulator');

async function controlSimulator(req, res, next) {
  try {
    const matchId = req.params.id;
    const action = String(req.body.action || 'start').toLowerCase();

    let match = await Match.findOne({ matchId });
    if (!match && matchId === 'demo') {
      match = await ensureDemoMatch(matchId);
    }
    if (!match) {
      return res.status(404).json({ error: 'Match not found.' });
    }

    if (action === 'start' || action === 'resume') {
      startSimulator(matchId);
      return res.json({ status: 'running', matchId, running: isSimulatorRunning(matchId) });
    }

    if (action === 'pause' || action === 'stop') {
      stopSimulator(matchId);
      return res.json({ status: 'paused', matchId, running: isSimulatorRunning(matchId) });
    }

    if (action === 'ball' || action === 'step') {
      const ball = await generateNextBall(matchId);
      return res.json({ status: 'ball_generated', matchId, ball });
    }

    return res.status(400).json({ error: 'Invalid action. Use "start", "pause", or "ball".' });
  } catch (err) {
    next(err);
  }
}

module.exports = { controlSimulator };

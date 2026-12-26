const Match = require('../models/Match');
const Ball = require('../models/Ball');
const { formatOvers, calculateRunRate } = require('../services/scoreService');
const { generateBallCommentary, fallbackCommentary } = require('../services/aiService');
const { settleOverPredictions } = require('../services/predictionService');
const { broadcastToMatch, formatBallMessage } = require('../websocket/wsServer');

const BATTERS_TEAM1 = [
  'R. Sharma', 'S. Gill', 'V. Kohli', 'S. Iyer', 'K. Rahul',
  'H. Pandya', 'R. Jadeja', 'A. Patel', 'K. Yadav', 'M. Shami', 'J. Bumrah',
];
const BATTERS_TEAM2 = [
  'T. Head', 'D. Warner', 'M. Labuschagne', 'S. Smith', 'G. Maxwell',
  'M. Marsh', 'A. Carey', 'P. Cummins', 'M. Starc', 'A. Zampa', 'J. Hazlewood',
];
const BOWLERS_TEAM1 = ['J. Bumrah', 'M. Shami', 'M. Siraj', 'K. Yadav', 'R. Jadeja'];
const BOWLERS_TEAM2 = ['P. Cummins', 'M. Starc', 'J. Hazlewood', 'A. Zampa', 'G. Maxwell'];

const EVENT_POOL = [
  { runs: 0, extras: 0, extraType: 'none', wicket: false, legal: true },
  { runs: 0, extras: 0, extraType: 'none', wicket: false, legal: true },
  { runs: 1, extras: 0, extraType: 'none', wicket: false, legal: true },
  { runs: 1, extras: 0, extraType: 'none', wicket: false, legal: true },
  { runs: 2, extras: 0, extraType: 'none', wicket: false, legal: true },
  { runs: 3, extras: 0, extraType: 'none', wicket: false, legal: true },
  { runs: 4, extras: 0, extraType: 'none', wicket: false, legal: true },
  { runs: 4, extras: 0, extraType: 'none', wicket: false, legal: true },
  { runs: 6, extras: 0, extraType: 'none', wicket: false, legal: true },
  { runs: 0, extras: 0, extraType: 'none', wicket: true, legal: true },
  { runs: 0, extras: 1, extraType: 'wide', wicket: false, legal: false },
  { runs: 0, extras: 1, extraType: 'noball', wicket: false, legal: false },
  { runs: 0, extras: 1, extraType: 'bye', wicket: false, legal: true },
  { runs: 0, extras: 1, extraType: 'legbye', wicket: false, legal: true },
];

// Active timer handles keyed by matchId to prevent duplicate loops
const timers = new Map();
const generating = new Set();

async function ensureDemoMatch(matchId = 'demo') {
  let match = await Match.findOne({ matchId });
  if (!match) {
    match = await Match.create({
      matchId,
      series: 'Krikbuzz Live Demo Cup',
      format: 'T20',
      team1: 'IND',
      team2: 'AUS',
      team1Logo: '/cricket/in.svg',
      team2Logo: '/cricket/au.svg',
      venue: 'Wankhede Stadium, Mumbai',
      status: 'live',
      currentInnings: 1,
      currentOver: 0,
      currentScore: 0,
      wickets: 0,
      legalBalls: 0,
      extras: 0,
      target: null,
      maxOvers: 20,
      striker: BATTERS_TEAM1[0],
      nonStriker: BATTERS_TEAM1[1],
      currentBowler: BOWLERS_TEAM2[0],
      lastSeq: 0,
      simulatorRunning: true,
    });
  }
  return match;
}

async function generateNextBall(matchId = 'demo') {
  if (generating.has(matchId)) return null;
  generating.add(matchId);

  try {
    const match = await Match.findOne({ matchId });
    if (!match) return null;

    const maxBalls = (match.maxOvers || 20) * 6;
    const battingPool = match.currentInnings === 1 ? BATTERS_TEAM1 : BATTERS_TEAM2;
    const bowlingPool = match.currentInnings === 1 ? BOWLERS_TEAM2 : BOWLERS_TEAM1;

    // Pick a realistic event
    const event = EVENT_POOL[Math.floor(Math.random() * EVENT_POOL.length)];
    const seq = (match.lastSeq || 0) + 1;
    const overBefore = Math.floor(match.legalBalls / 6);
    const ballInOver = (match.legalBalls % 6) + 1;

    const newScore = match.currentScore + event.runs + event.extras;
    const newExtras = match.extras + event.extras;
    const newWickets = event.wicket ? Math.min(10, match.wickets + 1) : match.wickets;
    const newLegalBalls = event.legal ? match.legalBalls + 1 : match.legalBalls;
    const oversStr = formatOvers(newLegalBalls);
    const runRate = calculateRunRate(newScore, newLegalBalls);

    const draftCommentary = fallbackCommentary({
      batsman: match.striker,
      bowler: match.currentBowler,
      runs: event.runs,
      extras: event.extras,
      extraType: event.extraType,
      wicket: event.wicket,
    });

    const ballDoc = await Ball.create({
      matchId: match.matchId,
      seq,
      innings: match.currentInnings,
      over: overBefore + 1,
      ball: event.legal ? ballInOver : Math.min(6, ballInOver),
      batsman: match.striker,
      bowler: match.currentBowler,
      runs: event.runs,
      extras: event.extras,
      extraType: event.extraType,
      wicket: event.wicket,
      legalDelivery: event.legal,
      commentary: draftCommentary,
      scoreSnapshot: newScore,
      wicketsSnapshot: newWickets,
      oversSnapshot: oversStr,
      runRateSnapshot: runRate,
    });

    // Update match state
    match.lastSeq = seq;
    match.currentScore = newScore;
    match.extras = newExtras;
    match.wickets = newWickets;
    match.legalBalls = newLegalBalls;
    match.currentOver = Math.floor(newLegalBalls / 6);
    match.status = 'live';

    // Handle wicket: bring in next unused batter, ensuring striker !== nonStriker
    if (event.wicket && newWickets < 10) {
      const nextIdx = Math.min(newWickets + 1, battingPool.length - 1);
      let incoming = battingPool[nextIdx];
      if (incoming === match.nonStriker) {
        incoming = battingPool.find((p) => p !== match.nonStriker) || incoming;
      }
      match.striker = incoming;
    }

    // Rotate strike on odd runs
    if (event.runs % 2 === 1 && !event.wicket) {
      const tmp = match.striker;
      match.striker = match.nonStriker;
      match.nonStriker = tmp;
    }

    // End of over logic
    const completedOver = event.legal && newLegalBalls % 6 === 0;
    if (completedOver) {
      const tmp = match.striker;
      match.striker = match.nonStriker;
      match.nonStriker = tmp;
      const overNum = newLegalBalls / 6;
      match.currentBowler = bowlingPool[overNum % bowlingPool.length];
    }

    // Innings switch / match completion cycle (keeps seq monotonically increasing)
    const inningsEnded = newWickets >= 10 || newLegalBalls >= maxBalls;
    const targetChased = match.currentInnings === 2 && match.target != null && newScore >= match.target;

    if (inningsEnded && match.currentInnings === 1) {
      match.firstInningsScore = newScore;
      match.target = newScore + 1;
      match.currentInnings = 2;
      match.currentScore = 0;
      match.wickets = 0;
      match.legalBalls = 0;
      match.currentOver = 0;
      match.extras = 0;
      match.striker = BATTERS_TEAM2[0];
      match.nonStriker = BATTERS_TEAM2[1];
      match.currentBowler = BOWLERS_TEAM1[0];
    } else if ((inningsEnded || targetChased) && match.currentInnings === 2) {
      // Restart a fresh demo match cycle while preserving lastSeq
      match.currentInnings = 1;
      match.firstInningsScore = 0;
      match.target = null;
      match.currentScore = 0;
      match.wickets = 0;
      match.legalBalls = 0;
      match.currentOver = 0;
      match.extras = 0;
      match.striker = BATTERS_TEAM1[0];
      match.nonStriker = BATTERS_TEAM1[1];
      match.currentBowler = BOWLERS_TEAM2[0];
    }

    await match.save();

    // 1. Broadcast immediately (NEVER block on AI)
    broadcastToMatch(matchId, formatBallMessage(ballDoc));

    // 2. Settle predictions if over completed
    if (completedOver) {
      settleOverPredictions(matchId, ballDoc.innings, ballDoc.over).catch((err) =>
        console.error('[Predictions] Settlement error:', err.message)
      );
    }

    // 3. Async AI commentary enhancement
    generateBallCommentary(ballDoc)
      .then(async (aiCommentary) => {
        if (aiCommentary && aiCommentary !== ballDoc.commentary) {
          await Ball.updateOne({ _id: ballDoc._id }, { commentary: aiCommentary });
          broadcastToMatch(matchId, {
            type: 'commentary_update',
            matchId,
            seq: ballDoc.seq,
            commentary: aiCommentary,
          });
        }
      })
      .catch(() => {});

    return ballDoc;
  } finally {
    generating.delete(matchId);
  }
}

function startSimulator(matchId = 'demo', intervalMs) {
  if (timers.has(matchId)) {
    return false; // Already running; prevent duplicate timers
  }
  const ms = intervalMs || Number(process.env.SIMULATOR_INTERVAL_MS) || 3000;
  const handle = setInterval(() => {
    generateNextBall(matchId).catch((err) =>
      console.error(`[Simulator:${matchId}] Error:`, err.message)
    );
  }, ms);
  if (handle.unref) handle.unref();
  timers.set(matchId, handle);
  Match.updateOne({ matchId }, { simulatorRunning: true }).catch(() => {});
  console.log(`[Simulator] Started for "${matchId}" (${ms}ms interval)`);
  return true;
}

function stopSimulator(matchId = 'demo') {
  const handle = timers.get(matchId);
  if (handle) {
    clearInterval(handle);
    timers.delete(matchId);
  }
  Match.updateOne({ matchId }, { simulatorRunning: false }).catch(() => {});
  console.log(`[Simulator] Paused for "${matchId}"`);
  return true;
}

function stopAllSimulators() {
  for (const [id, handle] of timers.entries()) {
    clearInterval(handle);
    timers.delete(id);
  }
}

function isSimulatorRunning(matchId = 'demo') {
  return timers.has(matchId);
}

module.exports = {
  ensureDemoMatch,
  generateNextBall,
  startSimulator,
  stopSimulator,
  stopAllSimulators,
  isSimulatorRunning,
};

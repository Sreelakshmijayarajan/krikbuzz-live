/**
 * Shared cricket scoreboard calculation service.
 * Ensures REST responses and WebSocket broadcasts always use identical math.
 */

const BUCKETS = ['0-5', '6-10', '11+'];

function formatOvers(legalBalls) {
  const completedOvers = Math.floor(legalBalls / 6);
  const ballsInOver = legalBalls % 6;
  return `${completedOvers}.${ballsInOver}`;
}

function calculateRunRate(totalRuns, legalBalls) {
  if (!legalBalls || legalBalls <= 0) return 0;
  return Number(((totalRuns * 6) / legalBalls).toFixed(2));
}

function calculateRequiredRunRate(target, currentScore, legalBalls, maxOvers = 20) {
  if (target == null) return null;
  const remainingRuns = Math.max(0, target - currentScore);
  const remainingBalls = Math.max(0, maxOvers * 6 - legalBalls);
  if (remainingBalls <= 0) return null;
  return Number(((remainingRuns * 6) / remainingBalls).toFixed(2));
}

function bucketForRuns(runs) {
  if (runs <= 5) return '0-5';
  if (runs <= 10) return '6-10';
  return '11+';
}

function scorePrediction(predictedBucket, actualRuns) {
  const actualBucket = bucketForRuns(actualRuns);
  if (predictedBucket === actualBucket) return 10;
  const pIdx = BUCKETS.indexOf(predictedBucket);
  const aIdx = BUCKETS.indexOf(actualBucket);
  if (Math.abs(pIdx - aIdx) === 1) return 3;
  return 0;
}

function buildScoreboard(match) {
  const overs = formatOvers(match.legalBalls || 0);
  const runRate = calculateRunRate(match.currentScore || 0, match.legalBalls || 0);
  const requiredRunRate =
    match.currentInnings === 2
      ? calculateRequiredRunRate(
          match.target,
          match.currentScore || 0,
          match.legalBalls || 0,
          match.maxOvers || 20
        )
      : null;

  return {
    matchId: match.matchId,
    series: match.series,
    format: match.format,
    team1: match.team1,
    team2: match.team2,
    team1Logo: match.team1Logo,
    team2Logo: match.team2Logo,
    venue: match.venue,
    status: match.status,
    currentInnings: match.currentInnings,
    currentOver: Math.floor((match.legalBalls || 0) / 6),
    score: match.currentScore || 0,
    wickets: match.wickets || 0,
    legalBalls: match.legalBalls || 0,
    overs,
    extras: match.extras || 0,
    runRate,
    target: match.target,
    requiredRunRate,
    striker: match.striker,
    nonStriker: match.nonStriker,
    currentBowler: match.currentBowler,
    lastSeq: match.lastSeq || 0,
    maxOvers: match.maxOvers || 20,
    simulatorRunning: Boolean(match.simulatorRunning),
  };
}

module.exports = {
  BUCKETS,
  formatOvers,
  calculateRunRate,
  calculateRequiredRunRate,
  bucketForRuns,
  scorePrediction,
  buildScoreboard,
};

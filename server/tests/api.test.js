const request = require('supertest');
const { createApp } = require('../app');
const {
  formatOvers,
  calculateRunRate,
  bucketForRuns,
  scorePrediction,
} = require('../services/scoreService');
const { fallbackCommentary } = require('../services/aiService');

describe('Krikbuzz Live Backend - Core Unit & Health Tests', () => {
  const app = createApp();

  test('GET /api/health returns status ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });

  test('formatOvers calculates overs accurately', () => {
    expect(formatOvers(0)).toBe('0.0');
    expect(formatOvers(5)).toBe('0.5');
    expect(formatOvers(6)).toBe('1.0');
    expect(formatOvers(15)).toBe('2.3');
  });

  test('calculateRunRate computes runs per over accurately', () => {
    expect(calculateRunRate(0, 0)).toBe(0);
    expect(calculateRunRate(45, 15)).toBe(18);
    expect(calculateRunRate(10, 9)).toBe(6.67);
  });

  test('bucketForRuns maps runs to correct prediction bucket', () => {
    expect(bucketForRuns(0)).toBe('0-5');
    expect(bucketForRuns(5)).toBe('0-5');
    expect(bucketForRuns(6)).toBe('6-10');
    expect(bucketForRuns(10)).toBe('6-10');
    expect(bucketForRuns(11)).toBe('11+');
    expect(bucketForRuns(18)).toBe('11+');
  });

  test('scorePrediction awards 10 exact, 3 adjacent, 0 otherwise', () => {
    expect(scorePrediction('6-10', 8)).toBe(10);
    expect(scorePrediction('0-5', 7)).toBe(3);
    expect(scorePrediction('11+', 9)).toBe(3);
    expect(scorePrediction('0-5', 14)).toBe(0);
    expect(scorePrediction('11+', 2)).toBe(0);
  });

  test('fallbackCommentary reflects actual ball events', () => {
    expect(
      fallbackCommentary({ batsman: 'R. Sharma', bowler: 'P. Cummins', runs: 6, extras: 0, extraType: 'none', wicket: false })
    ).toMatch(/SIX/);
    expect(
      fallbackCommentary({ batsman: 'R. Sharma', bowler: 'P. Cummins', runs: 0, extras: 0, extraType: 'none', wicket: true })
    ).toMatch(/WICKET/);
  });

  test('unknown routes return 404 JSON', async () => {
    const res = await request(app).get('/api/does-not-exist');
    expect(res.status).toBe(404);
    expect(res.body.error).toBeDefined();
  });
});

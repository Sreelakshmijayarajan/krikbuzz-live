const http = require('http');
const WebSocket = require('ws');
const request = require('supertest');
const bcrypt = require('bcrypt');
const { createApp } = require('../app');
const { attachWebSocketServer, broadcastToMatch, formatBallMessage } = require('../websocket/wsServer');
const { createChatRateLimiter } = require('../middleware/rateLimit');
const { moderateChatMessage, askTheMatch } = require('../services/aiService');
const { signToken, requireAuth, requireRole } = require('../middleware/auth');
const User = require('../models/User');
const Match = require('../models/Match');
const Ball = require('../models/Ball');
const Prediction = require('../models/Prediction');
const Chat = require('../models/Chat');

describe('Krikbuzz Live - Full Integration & WebSocket Suite', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('Auth signup hashes password, forces fan role, and prevents duplicate emails', async () => {
    const app = createApp();
    jest.spyOn(User, 'findOne').mockResolvedValueOnce(null);
    jest.spyOn(User, 'create').mockImplementationOnce(async (doc) => ({
      _id: 'user-1',
      ...doc,
      toSafeJSON: () => ({ id: 'user-1', name: doc.name, email: doc.email, role: doc.role }),
    }));

    const res = await request(app)
      .post('/api/auth/signup')
      .send({ name: 'Fan One', email: 'fan1@example.com', password: 'password123', role: 'admin' });

    expect(res.status).toBe(201);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.role).toBe('fan');
    expect(res.body.user.passwordHash).toBeUndefined();

    // Duplicate email
    jest.spyOn(User, 'findOne').mockResolvedValueOnce({ _id: 'user-1' });
    const dup = await request(app)
      .post('/api/auth/signup')
      .send({ name: 'Fan One', email: 'fan1@example.com', password: 'password123' });
    expect(dup.status).toBe(409);
  });

  test('Auth login validates password and rejects invalid credentials', async () => {
    const app = createApp();
    const hash = await bcrypt.hash('secret123', 4);
    const fakeUser = {
      _id: 'user-2',
      name: 'Fan Two',
      email: 'fan2@example.com',
      role: 'fan',
      passwordHash: hash,
      toSafeJSON: () => ({ id: 'user-2', name: 'Fan Two', email: 'fan2@example.com', role: 'fan' }),
    };

    jest.spyOn(User, 'findOne').mockReturnValue({
      select: jest.fn().mockResolvedValue(fakeUser),
    });

    const ok = await request(app)
      .post('/api/auth/login')
      .send({ email: 'fan2@example.com', password: 'secret123' });
    expect(ok.status).toBe(200);
    expect(ok.body.token).toBeDefined();

    const bad = await request(app)
      .post('/api/auth/login')
      .send({ email: 'fan2@example.com', password: 'wrongpass' });
    expect(bad.status).toBe(401);
  });

  test('Admin simulator endpoint rejects fans with 403 and allows admins', async () => {
    const app = createApp();
    const fanUser = { _id: 'fan-id', email: 'fan@example.com', role: 'fan' };
    const fanToken = signToken(fanUser);

    jest.spyOn(User, 'findById').mockResolvedValueOnce(fanUser);
    const fanRes = await request(app)
      .post('/api/matches/demo/simulate')
      .set('Authorization', `Bearer ${fanToken}`)
      .send({ action: 'pause' });
    expect(fanRes.status).toBe(403);

    const adminUser = { _id: 'admin-id', email: 'admin@example.com', role: 'admin' };
    const adminToken = signToken(adminUser);
    jest.spyOn(User, 'findById').mockResolvedValueOnce(adminUser);
    jest.spyOn(Match, 'findOne').mockResolvedValueOnce({ matchId: 'demo' });
    jest.spyOn(Match, 'updateOne').mockResolvedValueOnce({});

    const adminRes = await request(app)
      .post('/api/matches/demo/simulate')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ action: 'pause' });
    expect(adminRes.status).toBe(200);
    expect(adminRes.body.status).toBe('paused');
  });

  test('Predictions lock when over has started and reject duplicates', async () => {
    const app = createApp();
    const fanUser = { _id: 'fan-id', email: 'fan@example.com', role: 'fan' };
    const token = signToken(fanUser);

    jest.spyOn(User, 'findById').mockResolvedValue(fanUser);
    jest.spyOn(Match, 'findOne').mockResolvedValue({
      matchId: 'demo',
      currentInnings: 1,
      legalBalls: 14, // Over 3 in progress
    });

    const late = await request(app)
      .post('/api/matches/demo/predictions')
      .set('Authorization', `Bearer ${token}`)
      .send({ innings: 1, over: 3, bucket: '6-10' });
    expect(late.status).toBe(409);

    jest.spyOn(Prediction, 'findOne').mockResolvedValueOnce({ _id: 'pred-1' });
    const dup = await request(app)
      .post('/api/matches/demo/predictions')
      .set('Authorization', `Bearer ${token}`)
      .send({ innings: 1, over: 4, bucket: '6-10' });
    expect(dup.status).toBe(409);

    jest.spyOn(Prediction, 'findOne').mockResolvedValueOnce(null);
    jest.spyOn(Prediction, 'create').mockResolvedValueOnce({
      _id: 'pred-2',
      matchId: 'demo',
      innings: 1,
      over: 4,
      bucket: '6-10',
      status: 'pending',
    });
    const created = await request(app)
      .post('/api/matches/demo/predictions')
      .set('Authorization', `Bearer ${token}`)
      .send({ innings: 1, over: 4, bucket: '6-10' });
    expect(created.status).toBe(201);
  });

  test('Chat rate limiter enforces 5 messages per 10s (HTTP 429)', () => {
    const limiter = createChatRateLimiter({ max: 5, windowMs: 10000 });
    const req = { user: { _id: 'u1' }, ip: '127.0.0.1' };
    const next = jest.fn();

    for (let i = 0; i < 5; i++) {
      const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
      limiter(req, res, next);
    }
    expect(next).toHaveBeenCalledTimes(5);

    const blockedRes = { status: jest.fn().mockReturnThis(), json: jest.fn() };
    limiter(req, blockedRes, next);
    expect(blockedRes.status).toHaveBeenCalledWith(429);
  });

  test('Chat moderation blocks abusive messages (HTTP 422)', async () => {
    const app = createApp();
    const fanUser = { _id: 'fan-id', name: 'Fan', email: 'fan@example.com', role: 'fan' };
    const token = signToken(fanUser);
    jest.spyOn(User, 'findById').mockResolvedValue(fanUser);

    const mod = await moderateChatMessage('you are an idiot');
    expect(mod.allowed).toBe(false);

    const res = await request(app)
      .post('/api/matches/demo/chat')
      .set('Authorization', `Bearer ${token}`)
      .send({ text: 'you are an idiot' });
    expect(res.status).toBe(422);
  });

  test('Ask the Match uses stored facts and refuses unsupported stats', async () => {
    const noStats = await askTheMatch('Who is the top scorer?', {
      team1: 'IND',
      team2: 'AUS',
      score: 0,
      wickets: 0,
      overs: '0.0',
      runRate: 0,
      topScorer: null,
    });
    expect(noStats).toMatch(/does not contain/i);

    const withStats = await askTheMatch('Who is the top scorer?', {
      team1: 'IND',
      team2: 'AUS',
      score: 85,
      wickets: 2,
      overs: '10.0',
      runRate: 8.5,
      topScorer: { name: 'V. Kohli', runs: 44, balls: 28 },
    });
    expect(withStats).toContain('V. Kohli');
    expect(withStats).toContain('44');
  });

  test('WebSocket replays missed balls after since=10 and streams live ball 14 without duplicates', async () => {
    const storedBalls = [11, 12, 13].map((seq) => ({
      matchId: 'demo',
      seq,
      innings: 1,
      over: 2,
      ball: seq - 8,
      batsman: 'R. Sharma',
      bowler: 'P. Cummins',
      runs: 4,
      extras: 0,
      extraType: 'none',
      wicket: false,
      legalDelivery: true,
      commentary: `Ball ${seq}`,
      scoreSnapshot: seq * 4,
      wicketsSnapshot: 0,
      oversSnapshot: `1.${seq - 8}`,
      runRateSnapshot: 8.5,
      createdAt: new Date(),
    }));

    jest.spyOn(Ball, 'find').mockReturnValue({
      sort: jest.fn().mockResolvedValue(storedBalls),
    });

    const server = http.createServer(createApp());
    const wss = attachWebSocketServer(server);

    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const port = server.address().port;

    const received = [];
    await new Promise((resolve, reject) => {
      const ws = new WebSocket(`ws://127.0.0.1:${port}/ws?matchId=demo&since=10`);
      ws.on('error', reject);
      ws.on('message', (raw) => {
        const msg = JSON.parse(raw.toString());
        received.push(msg.seq);
        if (received.length === 3) {
          // Now broadcast a live ball 14
          broadcastToMatch(
            'demo',
            formatBallMessage({
              matchId: 'demo',
              seq: 14,
              innings: 1,
              over: 2,
              ball: 6,
              batsman: 'R. Sharma',
              bowler: 'P. Cummins',
              runs: 6,
              extras: 0,
              extraType: 'none',
              wicket: false,
              legalDelivery: true,
              commentary: 'Live six!',
              scoreSnapshot: 58,
              wicketsSnapshot: 0,
              oversSnapshot: '2.0',
              runRateSnapshot: 9.67,
              createdAt: new Date(),
            })
          );
        }
        if (received.length === 4) {
          ws.close();
          resolve();
        }
      });
    });

    expect(received).toEqual([11, 12, 13, 14]);
    await new Promise((resolve) => wss.close(() => server.close(resolve)));
  });
});

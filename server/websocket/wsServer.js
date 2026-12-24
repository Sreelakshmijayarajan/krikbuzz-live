const { WebSocketServer } = require('ws');
const { URL } = require('url');
const Ball = require('../models/Ball');

// Map<matchId, Set<ClientState>>
const rooms = new Map();

function getRoom(matchId) {
  if (!rooms.has(matchId)) {
    rooms.set(matchId, new Set());
  }
  return rooms.get(matchId);
}

function sendSafe(ws, payload) {
  if (ws.readyState === 1) {
    ws.send(JSON.stringify(payload));
  }
}

function removeClient(matchId, client) {
  const room = rooms.get(matchId);
  if (!room) return;
  room.delete(client);
  if (room.size === 0) {
    rooms.delete(matchId);
  }
}

function broadcastToMatch(matchId, message) {
  const room = rooms.get(matchId);
  if (!room) return;

  for (const client of room) {
    if (client.ws.readyState !== 1) {
      removeClient(matchId, client);
      continue;
    }

    // If client is still replaying historical balls, buffer live ball events
    if (client.replaying && message.type === 'ball') {
      client.buffer.push(message);
      continue;
    }

    if (message.type === 'ball' && message.seq <= client.lastSentSeq) {
      continue;
    }

    sendSafe(client.ws, message);
    if (message.type === 'ball') {
      client.lastSentSeq = Math.max(client.lastSentSeq, message.seq);
    }
  }
}

function formatBallMessage(ball) {
  return {
    type: 'ball',
    seq: ball.seq,
    matchId: ball.matchId,
    innings: ball.innings,
    over: ball.over,
    ball: ball.ball,
    batsman: ball.batsman,
    bowler: ball.bowler,
    runs: ball.runs,
    extras: ball.extras,
    extraType: ball.extraType,
    wicket: ball.wicket,
    legalDelivery: ball.legalDelivery,
    score: ball.scoreSnapshot,
    wickets: ball.wicketsSnapshot,
    overs: ball.oversSnapshot,
    runRate: ball.runRateSnapshot,
    commentary: ball.commentary,
    createdAt: ball.createdAt,
  };
}

function attachWebSocketServer(httpServer) {
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  wss.on('connection', async (ws, req) => {
    let matchId = 'demo';
    let since = 0;

    try {
      const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
      matchId = (url.searchParams.get('matchId') || 'demo').trim();
      const rawSince = url.searchParams.get('since');
      if (rawSince !== null) {
        const parsed = Number(rawSince);
        since = Number.isFinite(parsed) && parsed >= 0 ? Math.floor(parsed) : 0;
      }
    } catch {
      ws.close(1008, 'Invalid WebSocket URL parameters');
      return;
    }

    const client = {
      ws,
      lastSentSeq: since,
      replaying: true,
      buffer: [],
    };

    const room = getRoom(matchId);
    room.add(client);

    ws.on('close', () => removeClient(matchId, client));
    ws.on('error', () => removeClient(matchId, client));

    // Synchronized replay from MongoDB before flushing live buffer
    try {
      if (since >= 0) {
        const missed = await Ball.find({
          matchId,
          seq: { $gt: since },
        }).sort({ seq: 1 });

        for (const ball of missed) {
          if (ws.readyState !== 1) break;
          sendSafe(ws, formatBallMessage(ball));
          client.lastSentSeq = Math.max(client.lastSentSeq, ball.seq);
        }
      }

      // Flush any live balls that arrived during replay, skipping duplicates
      client.replaying = false;
      const buffered = client.buffer.sort((a, b) => a.seq - b.seq);
      client.buffer = [];
      for (const msg of buffered) {
        if (ws.readyState !== 1) break;
        if (msg.seq > client.lastSentSeq) {
          sendSafe(ws, msg);
          client.lastSentSeq = msg.seq;
        }
      }
    } catch (err) {
      client.replaying = false;
      client.buffer = [];
      console.error('[WS] Replay error:', err.message);
    }
  });

  console.log('[WS] WebSocket server attached at /ws');
  return wss;
}

module.exports = {
  attachWebSocketServer,
  broadcastToMatch,
  formatBallMessage,
};

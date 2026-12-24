require('dotenv').config();
const http = require('http');
const { createApp } = require('./app');
const { connectDB, disconnectDB } = require('./config/db');
const { attachWebSocketServer } = require('./websocket/wsServer');
const { ensureAdminSeeded } = require('./utils/seedAdmin');
const {
  ensureDemoMatch,
  startSimulator,
  stopAllSimulators,
} = require('./simulator/ballSimulator');

const PORT = Number(process.env.PORT) || 5000;
const HOST = process.env.HOST || '0.0.0.0';
const DEMO_MATCH_ID = process.env.DEMO_MATCH_ID || 'demo';

async function bootstrap() {
  await connectDB();
  await ensureAdminSeeded();
  await ensureDemoMatch(DEMO_MATCH_ID);

  const app = createApp();
  const server = http.createServer(app);
  attachWebSocketServer(server);

  server.listen(PORT, HOST, () => {
    console.log(`[Server] Krikbuzz Live listening on http://${HOST}:${PORT}`);
    console.log(`[Server] Health check: http://${HOST}:${PORT}/api/health`);
    console.log(`[Server] WebSocket:    ws://${HOST}:${PORT}/ws?matchId=${DEMO_MATCH_ID}&since=0`);
    startSimulator(DEMO_MATCH_ID);
  });

  const shutdown = async (signal) => {
    console.log(`\n[Server] Received ${signal}. Shutting down gracefully...`);
    stopAllSimulators();
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

bootstrap().catch((err) => {
  console.error('[Server] Fatal startup error:', err.message);
  process.exit(1);
});

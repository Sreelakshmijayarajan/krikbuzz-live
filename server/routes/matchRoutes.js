const express = require('express');
const { listMatches, getMatch, getMatchBalls } = require('../controllers/matchController');
const { submitPrediction, listLeaderboard } = require('../controllers/predictionController');
const { postChat, getChat } = require('../controllers/chatController');
const { ask } = require('../controllers/aiController');
const { controlSimulator } = require('../controllers/adminController');
const { requireAuth, requireRole } = require('../middleware/auth');
const { createChatRateLimiter } = require('../middleware/rateLimit');

const router = express.Router();
const chatLimiter = createChatRateLimiter({ max: 5, windowMs: 10_000 });

router.get('/', listMatches);
router.get('/:id', getMatch);
router.get('/:id/balls', getMatchBalls);

router.post('/:id/predictions', requireAuth, requireRole('fan', 'admin'), submitPrediction);
router.get('/:id/leaderboard', listLeaderboard);

router.get('/:id/chat', getChat);
router.post('/:id/chat', requireAuth, requireRole('fan', 'admin'), chatLimiter, postChat);

router.post('/:id/ask', ask);
router.post('/:id/simulate', requireAuth, requireRole('admin'), controlSimulator);

module.exports = router;

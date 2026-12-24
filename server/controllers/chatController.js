const Chat = require('../models/Chat');
const { moderateChatMessage } = require('../services/aiService');
const { broadcastToMatch } = require('../websocket/wsServer');

async function postChat(req, res, next) {
  try {
    const matchId = req.params.id;
    const text = String(req.body.text || '').trim();

    if (!text) {
      return res.status(400).json({ error: 'Message text cannot be empty.' });
    }
    if (text.length > 500) {
      return res.status(400).json({ error: 'Message must be 500 characters or fewer.' });
    }

    // Moderate before saving or broadcasting
    const moderation = await moderateChatMessage(text);
    if (!moderation.allowed) {
      return res.status(422).json({ error: moderation.reason || 'Message blocked by moderation.' });
    }

    const message = await Chat.create({
      userId: req.user._id,
      matchId,
      username: req.user.name,
      profileImage: req.user.profileImage,
      text,
    });

    const payload = {
      type: 'chat',
      id: message._id.toString(),
      matchId,
      userId: message.userId.toString(),
      username: message.username,
      profileImage: message.profileImage,
      text: message.text,
      createdAt: message.createdAt,
    };

    broadcastToMatch(matchId, payload);
    res.status(201).json({ message: payload });
  } catch (err) {
    next(err);
  }
}

async function getChat(req, res, next) {
  try {
    const matchId = req.params.id;
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 50));
    const page = Math.max(1, Number(req.query.page) || 1);
    const skip = (page - 1) * limit;

    const messages = await Chat.find({ matchId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.json({
      messages: messages.reverse().map((m) => ({
        id: m._id.toString(),
        matchId: m.matchId,
        userId: m.userId.toString(),
        username: m.username,
        profileImage: m.profileImage,
        text: m.text,
        createdAt: m.createdAt,
      })),
      page,
      limit,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { postChat, getChat };

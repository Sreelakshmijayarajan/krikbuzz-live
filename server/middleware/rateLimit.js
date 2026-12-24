/**
 * Sliding-window per-user rate limiter for chat messages.
 * Default: 5 messages per 10 seconds per user.
 */
function createChatRateLimiter({ max = 5, windowMs = 10_000 } = {}) {
  const hits = new Map();

  // Periodic cleanup to prevent memory leaks
  const cleanup = setInterval(() => {
    const cutoff = Date.now() - windowMs;
    for (const [key, timestamps] of hits.entries()) {
      const valid = timestamps.filter((t) => t > cutoff);
      if (valid.length === 0) hits.delete(key);
      else hits.set(key, valid);
    }
  }, windowMs * 2);
  if (cleanup.unref) cleanup.unref();

  return function chatRateLimiter(req, res, next) {
    const key = req.user ? req.user._id.toString() : req.ip;
    const now = Date.now();
    const cutoff = now - windowMs;
    const timestamps = (hits.get(key) || []).filter((t) => t > cutoff);

    if (timestamps.length >= max) {
      return res.status(429).json({
        error: `Rate limit exceeded. Maximum ${max} messages per ${windowMs / 1000} seconds.`,
      });
    }

    timestamps.push(now);
    hits.set(key, timestamps);
    next();
  };
}

module.exports = { createChatRateLimiter };

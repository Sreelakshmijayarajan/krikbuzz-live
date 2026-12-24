/**
 * Google Gemini AI Service with timeouts and deterministic fallbacks.
 * - Live commentary generation (never blocks ball delivery)
 * - Grounded "Ask the Match" Q&A (uses supplied MongoDB facts only)
 * - Chat moderation (detects abusive/inappropriate content)
 */

const ABUSIVE_PATTERNS = [
  /\b(idiot|stupid|dumb|hate|kill|murder|bastard|damn|shit|fuck|bitch|asshole|slur|abuse)\b/i,
];

function getGeminiConfig() {
  const apiKey = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL || 'gemini-1.5-flash';
  const configured = Boolean(apiKey && !apiKey.includes('your_gemini_api_key'));
  return { apiKey, model, configured };
}

async function callGemini(prompt, { timeoutMs = 4000 } = {}) {
  const { apiKey, model, configured } = getGeminiConfig();
  if (!configured) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.4, maxOutputTokens: 120 },
      }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    return typeof text === 'string' ? text.trim() : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function fallbackCommentary(ball) {
  if (ball.wicket) {
    return `WICKET! ${ball.bowler} strikes and sends ${ball.batsman} back to the pavilion.`;
  }
  if (ball.extraType === 'wide') {
    return `Wide ball from ${ball.bowler}. Extra run added to the total.`;
  }
  if (ball.extraType === 'noball') {
    return `No-ball by ${ball.bowler}! Free hit coming up for ${ball.batsman}.`;
  }
  if (ball.runs === 6) {
    return `SIX! ${ball.batsman} launches ${ball.bowler} cleanly over the boundary rope.`;
  }
  if (ball.runs === 4) {
    return `FOUR! Well-timed shot by ${ball.batsman} off ${ball.bowler}.`;
  }
  if (ball.runs === 3) {
    return `${ball.batsman} finds the gap off ${ball.bowler} and they run three.`;
  }
  if (ball.runs === 2) {
    return `Worked away by ${ball.batsman} for a quick couple of runs.`;
  }
  if (ball.runs === 1) {
    return `Single taken by ${ball.batsman} off ${ball.bowler}. Strike rotated.`;
  }
  return `Dot ball. Good length from ${ball.bowler}, defended by ${ball.batsman}.`;
}

async function generateBallCommentary(ball) {
  const prompt = [
    'Write ONE short, natural cricket commentary sentence (max 18 words).',
    'Use ONLY these exact facts. Do not invent any player action or stat:',
    `Bowler: ${ball.bowler}, Batsman: ${ball.batsman}, Runs: ${ball.runs}, Extras: ${ball.extras} (${ball.extraType}), Wicket: ${ball.wicket}.`,
  ].join(' ');

  const aiText = await callGemini(prompt, { timeoutMs: 3500 });
  return aiText || fallbackCommentary(ball);
}

async function moderateChatMessage(text) {
  const trimmed = String(text || '').trim();
  if (ABUSIVE_PATTERNS.some((rx) => rx.test(trimmed))) {
    return { allowed: false, reason: 'Message blocked due to inappropriate language.' };
  }

  const { configured } = getGeminiConfig();
  if (!configured) {
    return { allowed: true };
  }

  const prompt = [
    'You are a strict cricket fan chat moderator.',
    'Respond with ONLY "ALLOW" or "BLOCK".',
    'Block hate speech, harassment, profanity, or threats. Allow normal cricket excitement.',
    `Message: "${trimmed}"`,
  ].join('\n');

  const verdict = await callGemini(prompt, { timeoutMs: 2500 });
  if (verdict && verdict.toUpperCase().includes('BLOCK')) {
    return { allowed: false, reason: 'Message blocked by AI moderation.' };
  }
  return { allowed: true };
}

function buildFallbackAnswer(question, facts) {
  const q = question.toLowerCase();
  if (q.includes('top scorer') || q.includes('highest')) {
    if (!facts.topScorer) {
      return 'The stored match data does not contain batting statistics yet.';
    }
    return `The top scorer is ${facts.topScorer.name} with ${facts.topScorer.runs} runs off ${facts.topScorer.balls} balls.`;
  }
  if (q.includes('wicket')) {
    return `${facts.team1} are currently ${facts.score}/${facts.wickets} in ${facts.overs} overs.`;
  }
  if (q.includes('run rate') || q.includes('rrr')) {
    const rrr = facts.requiredRunRate != null ? ` Required run rate is ${facts.requiredRunRate}.` : '';
    return `The current run rate is ${facts.runRate} (${facts.score}/${facts.wickets} in ${facts.overs} overs).${rrr}`;
  }
  if (q.includes('bowler') || q.includes('bowling')) {
    return `The current bowler is ${facts.currentBowler}.`;
  }
  if (q.includes('score') || q.includes('over')) {
    return `Current score is ${facts.score}/${facts.wickets} after ${facts.overs} overs.`;
  }
  if (q.includes('need') || q.includes('target')) {
    if (facts.target == null) {
      return 'There is no target set yet because the first innings is in progress.';
    }
    const needed = Math.max(0, facts.target - facts.score);
    return `Target is ${facts.target}. ${needed} runs needed to win.`;
  }
  return `Stored match snapshot: ${facts.team1} vs ${facts.team2}, score ${facts.score}/${facts.wickets} in ${facts.overs} overs (RR ${facts.runRate}).`;
}

async function askTheMatch(question, facts) {
  const prompt = [
    'You are the Krikbuzz Live Match Assistant.',
    'Answer the user question concisely using ONLY the supplied JSON facts.',
    'If the supplied facts do not contain the answer, say: "The stored match data does not contain that information."',
    `Facts: ${JSON.stringify(facts)}`,
    `Question: ${question}`,
  ].join('\n');

  const aiText = await callGemini(prompt, { timeoutMs: 4000 });
  return aiText || buildFallbackAnswer(question, facts);
}

module.exports = {
  generateBallCommentary,
  fallbackCommentary,
  moderateChatMessage,
  askTheMatch,
};

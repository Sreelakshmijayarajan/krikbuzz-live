/**
 * Environment-based API & WebSocket client for connecting the existing
 * Krikbuzz Live React frontend to the Express + MongoDB + WS backend.
 */

function getDefaultApiBase() {
  if (import.meta.env.VITE_API_URL) return import.meta.env.VITE_API_URL
  if (typeof window !== 'undefined' && import.meta.env.PROD) return '/api'
  return 'http://localhost:5000/api'
}

function getDefaultWsBase() {
  if (import.meta.env.VITE_WS_URL) return import.meta.env.VITE_WS_URL
  if (typeof window !== 'undefined' && import.meta.env.PROD) {
    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
    return `${proto}//${window.location.host}/ws`
  }
  return 'ws://localhost:5000/ws'
}

const API_BASE = getDefaultApiBase()
const WS_BASE = getDefaultWsBase()

const TOKEN_KEY = 'krikbuzz_jwt'

export function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

export function setToken(token) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token)
    else localStorage.removeItem(TOKEN_KEY)
  } catch {
    // Ignore storage errors
  }
}

async function request(path, options = {}) {
  const token = getToken()
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`)
  }
  return data
}

export const api = {
  health: () => request('/health'),
  signup: (payload) => request('/auth/signup', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) => request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  me: () => request('/auth/me'),
  matches: () => request('/matches'),
  match: (id) => request(`/matches/${id}`),
  balls: (id, since = 0) => request(`/matches/${id}/balls?since=${since}`),
  predict: (id, payload) =>
    request(`/matches/${id}/predictions`, { method: 'POST', body: JSON.stringify(payload) }),
  leaderboard: (id) => request(`/matches/${id}/leaderboard`),
  chat: (id, page = 1, limit = 50) => request(`/matches/${id}/chat?page=${page}&limit=${limit}`),
  sendChat: (id, text) =>
    request(`/matches/${id}/chat`, { method: 'POST', body: JSON.stringify({ text }) }),
  ask: (id, question) =>
    request(`/matches/${id}/ask`, { method: 'POST', body: JSON.stringify({ question }) }),
  simulate: (id, action) =>
    request(`/matches/${id}/simulate`, { method: 'POST', body: JSON.stringify({ action }) }),
}

export function createMatchSocket(matchId = 'demo', since = 0, handlers = {}) {
  const url = `${WS_BASE}?matchId=${encodeURIComponent(matchId)}&since=${encodeURIComponent(since)}`
  const ws = new WebSocket(url)
  ws.onopen = (e) => handlers.onOpen?.(e)
  ws.onmessage = (e) => {
    try {
      const data = JSON.parse(e.data)
      handlers.onMessage?.(data)
    } catch {
      // Ignore malformed payloads
    }
  }
  ws.onerror = (e) => handlers.onError?.(e)
  ws.onclose = (e) => handlers.onClose?.(e)
  return ws
}

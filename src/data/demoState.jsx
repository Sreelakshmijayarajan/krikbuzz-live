import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { fixtures, totalBalls, pickOptions, seedMessages, fans } from './demoData'
import { api, createMatchSocket, getToken, setToken } from '../services/api'

const Context = createContext()
export const useDemo = () => useContext(Context)
export const guest = { name: 'Guest Fan', email: '', favorite: 'IND', role: 'fan' }

export function roundFor(m) {
  return Math.floor((m.balls || 0) / 6) + ((m.balls || 0) % 6 ? 1 : 0)
}

function mapBackendMatch(bm) {
  const statusMap = { live: 'Live', upcoming: 'Upcoming', completed: 'Completed' }
  return {
    id: bm.matchId,
    isBackend: true,
    sides: [bm.team1, bm.team2],
    status: statusMap[bm.status] || 'Live',
    format: bm.format || 'T20',
    series: bm.series || 'Krikbuzz Live Series',
    venue: bm.venue || 'Stadium',
    runs: bm.score ?? 0,
    wickets: bm.wickets ?? 0,
    balls: bm.legalBalls ?? 0,
    target: bm.target ?? 181,
    extras: bm.extras ?? 0,
    runRate: bm.runRate ?? 0,
    requiredRunRate: bm.requiredRunRate ?? null,
    currentInnings: bm.currentInnings ?? 1,
    striker: bm.striker,
    nonStriker: bm.nonStriker,
    currentBowler: bm.currentBowler,
    lastSeq: bm.lastSeq ?? 0,
    simulatorRunning: Boolean(bm.simulatorRunning),
    recent: [],
    played: [],
  }
}

function formatBallToken(b) {
  if (b.wicket) return 'W'
  if (b.extraType === 'wide') return 'Wd'
  if (b.extraType === 'noball') return 'Nb'
  return b.runs ?? 0
}

const BUCKETS = ['0-5', '6-10', '11+']

export function DemoProvider({ children }) {
  const [game, setGame] = useState({ matches: fixtures, picks: [] })
  const [profile, setProfile] = useState(null)
  const [backendOnline, setBackendOnline] = useState(false)
  const [toast, setToast] = useState('')
  const [unread, setUnread] = useState(true)
  const [muted, setMuted] = useState([])
  const [messages, setMessages] = useState(() =>
    Object.fromEntries(
      Object.entries(seedMessages).map(([id, list]) => [
        id,
        list.map(([fan, text], i) => ({
          ...fans[fan],
          text,
          time: Date.now() - (list.length - i) * 60000,
          id: `${id}-${i}`,
        })),
      ])
    )
  )

  const timer = useRef()
  const lastSeqRef = useRef(0)
  const wsRef = useRef(null)
  const reconnectTimer = useRef(null)

  useEffect(() => () => clearTimeout(timer.current), [])

  function notify(text) {
    clearTimeout(timer.current)
    setToast(text)
    timer.current = setTimeout(() => setToast(''), 3500)
  }

  // Restore JWT session & load backend matches + WebSocket stream
  useEffect(() => {
    let active = true

    async function init() {
      if (getToken()) {
        try {
          const { user } = await api.me()
          if (active && user) {
            setProfile({
              id: user.id,
              name: user.name,
              email: user.email,
              role: user.role || 'fan',
              favorite: user.favoriteTeam || 'IND',
              profileImage: user.profileImage,
            })
          }
        } catch {
          setToken(null)
        }
      }

      try {
        const { matches: serverMatches } = await api.matches()
        if (!active || !Array.isArray(serverMatches) || serverMatches.length === 0) return
        setBackendOnline(true)

        const mapped = serverMatches.map(mapBackendMatch)
        const primary = mapped[0]

        // Load initial ball history for primary match
        let initialBalls = []
        try {
          const { balls } = await api.balls(primary.id, 0)
          initialBalls = Array.isArray(balls) ? balls : []
        } catch {
          initialBalls = []
        }

        if (initialBalls.length > 0) {
          lastSeqRef.current = initialBalls[initialBalls.length - 1].seq
          primary.played = initialBalls.map((b) => ({
            seq: b.seq,
            innings: b.innings,
            over: b.over,
            ballNo: b.ball,
            ball: formatBallToken(b),
            at: (b.over - 1) * 6 + b.ball,
            batsman: b.batsman,
            bowler: b.bowler,
            commentary: b.commentary,
          }))
          primary.recent = primary.played.slice(-6).map((x) => x.ball)
        } else {
          lastSeqRef.current = primary.lastSeq || 0
        }

        setGame((g) => {
          const ids = new Set(mapped.map((m) => m.id))
          return {
            ...g,
            matches: [...mapped, ...fixtures.filter((f) => !ids.has(f.id))],
          }
        })

        // Connect WebSocket with sequence-based reconnect recovery
        const connectWs = (attempt = 0) => {
          if (!active) return
          const ws = createMatchSocket(primary.id, lastSeqRef.current, {
            onMessage: (msg) => {
              if (!active) return
              if (msg.type === 'ball') {
                if (msg.seq <= lastSeqRef.current) return
                lastSeqRef.current = msg.seq
                const token = formatBallToken(msg)
                setGame((g) => ({
                  ...g,
                  matches: g.matches.map((m) => {
                    if (m.id !== msg.matchId) return m
                    const entry = {
                      seq: msg.seq,
                      innings: msg.innings,
                      over: msg.over,
                      ballNo: msg.ball,
                      ball: token,
                      at: (msg.over - 1) * 6 + msg.ball,
                      batsman: msg.batsman,
                      bowler: msg.bowler,
                      commentary: msg.commentary,
                    }
                    const played = [...(m.played || []), entry]
                    return {
                      ...m,
                      runs: msg.score ?? m.runs,
                      wickets: msg.wickets ?? m.wickets,
                      balls: (msg.over - 1) * 6 + msg.ball,
                      runRate: msg.runRate ?? m.runRate,
                      striker: msg.batsman || m.striker,
                      currentBowler: msg.bowler || m.currentBowler,
                      lastSeq: msg.seq,
                      played,
                      recent: [...(m.recent || []), token].slice(-6),
                    }
                  }),
                }))
              } else if (msg.type === 'commentary_update') {
                setGame((g) => ({
                  ...g,
                  matches: g.matches.map((m) =>
                    m.id !== msg.matchId
                      ? m
                      : {
                          ...m,
                          played: (m.played || []).map((b) =>
                            b.seq === msg.seq ? { ...b, commentary: msg.commentary } : b
                          ),
                        }
                  ),
                }))
              } else if (msg.type === 'chat') {
                setMessages((old) => {
                  const list = old[msg.matchId] || []
                  if (list.some((x) => x.id === msg.id)) return old
                  return {
                    ...old,
                    [msg.matchId]: [
                      ...list,
                      {
                        id: msg.id,
                        name: msg.username,
                        initials: (msg.username || 'FN').slice(0, 2).toUpperCase(),
                        text: msg.text,
                        time: new Date(msg.createdAt || Date.now()).getTime(),
                        color: 'bg-[#e5edff] text-[#254789]',
                      },
                    ],
                  }
                })
              }
            },
            onClose: () => {
              if (!active) return
              const delay = Math.min(1000 * 2 ** attempt, 10000)
              reconnectTimer.current = setTimeout(() => connectWs(attempt + 1), delay)
            },
          })
          wsRef.current = ws
        }

        connectWs(0)
      } catch {
        setBackendOnline(false)
      }
    }

    init()
    return () => {
      active = false
      clearTimeout(reconnectTimer.current)
      wsRef.current?.close()
    }
  }, [])

  function saveProfile(value) {
    if (!value) {
      setToken(null)
    }
    setProfile(value)
    notify(value ? 'Profile updated' : 'Signed out')
  }

  async function loginUser(email, password) {
    try {
      const { token, user } = await api.login({ email, password })
      setToken(token)
      const next = {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role || 'fan',
        favorite: user.favoriteTeam || 'IND',
        profileImage: user.profileImage,
      }
      setProfile(next)
      setBackendOnline(true)
      notify(`Welcome back, ${next.name}`)
      return next
    } catch (err) {
      if (backendOnline) throw err
      // Offline demo fallback
      const fallback = {
        name: email.split('@')[0],
        email,
        favorite: 'IND',
        role: 'fan',
      }
      setProfile(fallback)
      notify('Signed in (offline demo mode)')
      return fallback
    }
  }

  async function signupUser(name, email, password) {
    try {
      const { token, user } = await api.signup({ name, email, password })
      setToken(token)
      const next = {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role || 'fan',
        favorite: user.favoriteTeam || 'IND',
        profileImage: user.profileImage,
      }
      setProfile(next)
      setBackendOnline(true)
      notify(`Account created for ${next.name}`)
      return next
    } catch (err) {
      if (backendOnline) throw err
      const fallback = { name, email, favorite: 'IND', role: 'fan' }
      setProfile(fallback)
      notify('Demo account created (offline mode)')
      return fallback
    }
  }

  async function lock(match, choice) {
    const round = roundFor(match)
    if (match.isBackend && backendOnline) {
      if (!getToken()) {
        notify('Please log in to submit a prediction')
        return
      }
      try {
        await api.predict(match.id, {
          innings: match.currentInnings || 1,
          over: round + 1,
          bucket: BUCKETS[choice],
        })
      } catch (err) {
        notify(err.message)
        return
      }
    }
    setGame((g) =>
      g.picks.some((p) => p.match === match.id && p.round === round)
        ? g
        : { ...g, picks: [{ match: match.id, round, choice, points: null }, ...g.picks] }
    )
    notify(`${pickOptions[choice].label} locked for over ${round + 1}`)
  }

  async function simulate(id, action = 'ball') {
    const target = game.matches.find((x) => x.id === id)
    if (target?.isBackend && backendOnline) {
      try {
        await api.simulate(id, action)
        notify(`Simulator: ${action}`)
      } catch (err) {
        notify(err.message)
      }
      return
    }

    setGame((g) => {
      const m = g.matches.find((x) => x.id === id)
      if (!m || m.status !== 'Live') return g
      let { runs, wickets, balls } = m
      const prev = m.played || []
      const sequence = [1, 4, 0, 2, 1, 0, 6, 1, 'W', 0, 4, 1]
      const events = []
      do {
        const ball = sequence[balls % sequence.length]
        balls++
        if (ball === 'W') wickets++
        else runs += ball
        events.push({ ball, at: balls })
      } while (balls % 6 && runs < m.target && wickets < 10 && balls < totalBalls(m))
      const complete = runs >= m.target || wickets >= 10 || balls >= totalBalls(m)
      const played = [...prev, ...events]
      const next = {
        ...m,
        runs,
        wickets,
        balls,
        played,
        recent: [...m.recent, ...events.map((e) => e.ball)].slice(-6),
        status: complete ? 'Completed' : 'Live',
      }
      return {
        matches: g.matches.map((x) => (x.id === id ? next : x)),
        picks: g.picks.map((p) => {
          if (p.match !== id || p.points !== null) return p
          const over = played.filter((e) => Math.ceil(e.at / 6) === p.round + 1)
          if (!over.length && complete) return { ...p, points: 0, void: true }
          if (over.length < 6) return complete ? { ...p, points: 0, void: true } : p
          const score = over.reduce((n, e) => n + (Number(e.ball) || 0), 0)
          return { ...p, points: p.choice === (score <= 5 ? 0 : score <= 10 ? 1 : 2) ? 100 : 0 }
        }),
      }
    })
    notify('Demo match advanced')
  }

  function setStatus(id, status) {
    setGame((g) => ({
      matches: g.matches.map((m) =>
        m.id !== id
          ? m
          : status === 'Live' && m.status === 'Upcoming'
            ? { ...m, status, runs: 0, wickets: 0, balls: 0, target: m.format === 'ODI' ? 278 : 181, recent: [] }
            : { ...m, status, stopped: status === 'Completed' && m.status === 'Live' }
      ),
      picks:
        status === 'Completed'
          ? g.picks.map((p) => (p.match === id && p.points === null ? { ...p, points: 0, void: true } : p))
          : g.picks,
    }))
    notify(`Match marked ${status.toLowerCase()}`)
  }

  async function send(id, text) {
    const match = game.matches.find((m) => m.id === id)
    if (match?.isBackend && backendOnline) {
      if (!getToken()) {
        notify('Please log in to send chat messages')
        return false
      }
      try {
        const { message } = await api.sendChat(id, text)
        setMessages((old) => {
          const list = old[id] || []
          if (list.some((x) => x.id === message.id)) return old
          return {
            ...old,
            [id]: [
              ...list,
              {
                id: message.id,
                name: message.username,
                initials: (message.username || 'FN').slice(0, 2).toUpperCase(),
                text: message.text,
                time: new Date(message.createdAt || Date.now()).getTime(),
                own: true,
                color: 'bg-[#ffe3d9] text-[#822c23]',
              },
            ],
          }
        })
        return true
      } catch (err) {
        notify(err.message)
        return false
      }
    }

    const name = (profile || guest).name
    setMessages((old) => ({
      ...old,
      [id]: [
        ...(old[id] || []),
        {
          id: crypto.randomUUID(),
          name,
          initials: name.slice(0, 2).toUpperCase(),
          text,
          time: Date.now(),
          own: true,
          color: 'bg-[#ffe3d9] text-[#822c23]',
        },
      ],
    }))
    return true
  }

  function toggleMuted(name) {
    const active = muted.includes(name)
    setMuted(active ? muted.filter((n) => n !== name) : [...muted, name])
    notify(`${name} ${active ? 'unmuted' : 'muted'} in demo chat`)
  }

  const points = game.picks.reduce((n, p) => n + (p.points || 0), 0)

  return (
    <Context.Provider
      value={{
        ...game,
        profile,
        backendOnline,
        saveProfile,
        loginUser,
        signupUser,
        toast,
        notify,
        unread,
        setUnread,
        lock,
        simulate,
        setStatus,
        messages,
        send,
        points,
        muted,
        toggleMuted,
      }}
    >
      {children}
    </Context.Provider>
  )
}

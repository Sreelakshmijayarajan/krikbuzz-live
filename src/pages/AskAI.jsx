import { useEffect, useRef, useState } from 'react'
import { ArrowUp, RotateCcw, Sparkles } from 'lucide-react'
import GlassButton from '../components/GlassButton'
import { field, Photo, wrap } from '../components/UI'
import { useDemo } from '../data/demoState'
import { api } from '../services/api'
import { matchNote, overs, teams } from '../data/demoData'

function answer(q, matches) {
  const text = q.toLowerCase()
  if (text.includes('powerplay')) return 'The T20 powerplay is the first six overs of an innings. Only two fielders are allowed outside the 30-yard circle, which gives batters more chances to find the boundary.'
  if (/prediction|points|pick/.test(text)) return 'Pick 0–5, 6–10, or 11+ runs for the next complete over, then lock it in. A correct call earns 100 demo points once that over finishes.'
  if (/rate|rrr/.test(text)) return 'Required run rate is the average runs per over the chasing team needs to win. Divide runs needed by balls remaining, then multiply by six. For example, 30 from 18 balls requires 10 runs per over.'
  const mentions = s => text.includes(teams[s][0].toLowerCase())
  const m = matches.find(x => x.sides.every(mentions)) || matches.find(x => x.sides.some(mentions)) || (/score|live|match/.test(text) ? matches.find(x => x.status === 'Live') : null)
  if (m) return m.status === 'Upcoming' ? `${m.sides.join(' vs ')} hasn’t started in the demo. ${matchNote(m)} at ${m.venue}.` : `In the demo, ${teams[m.sides[0]][0]} are ${m.runs}/${m.wickets} after ${overs(m.balls)} overs. ${matchNote(m)}. This isn’t a real-time score.`
  if (/wicket|over|boundar/.test(text)) return 'An over is six legal deliveries. A wicket generally means a batter is out, and a boundary scores four if the ball reaches the rope after bouncing, or six if it clears the rope on the full.'
  return 'I can answer questions about the demo fixtures, predictions, powerplays, and run rates. Try asking for a demo score or how the next-over game works.'
}

export default function AskAI() {
  const { matches, backendOnline } = useDemo()
  const current = matches.find(m => m.status === 'Live') || matches[0]
  const fixture = current.sides.map(s => teams[s][0]).join(' vs ')
  const ideas = [`What’s the ${fixture} score?`, 'Who is the top scorer?', 'What is the current run rate?', 'Who is bowling now?']
  const [chat, setChat] = useState([])
  const [question, setQuestion] = useState('')
  const [loading, setLoading] = useState(false)
  const timer = useRef()
  const messages = useRef(null)
  const input = useRef(null)
  useEffect(() => () => clearTimeout(timer.current), [])
  useEffect(() => { if (messages.current) messages.current.scrollTop = messages.current.scrollHeight }, [chat, loading])
  async function send(text) {
    if (!text.trim() || loading) return
    const trimmed = text.trim()
    setChat(old => [...old, { text: trimmed, own: true }])
    setQuestion('')
    setLoading(true)
    if (current.isBackend && backendOnline) {
      try {
        const res = await api.ask(current.id, trimmed)
        setChat(old => [...old, { text: res.answer }])
        setLoading(false)
        input.current?.focus()
        return
      } catch {
        // Fallback to local answer if request fails
      }
    }
    const response = answer(trimmed, matches)
    timer.current = setTimeout(() => { setChat(old => [...old, { text: response }]); setLoading(false) }, 450)
    input.current?.focus()
  }
  function clear() { clearTimeout(timer.current); setChat([]); setQuestion(''); setLoading(false); input.current?.focus() }
  return <div className={`${wrap} py-7 sm:py-10`}><section className="rounded-3xl border border-line bg-[radial-gradient(ellipse_at_50%_32%,#e7f0e4,#fbf7ee_72%)] p-4 sm:p-7"><header className="flex flex-wrap items-center justify-between gap-2"><div className="flex items-center gap-2 text-sm font-extrabold text-forest"><Sparkles size={18} /> Krikbuzz Assistant <span className="rounded-full bg-cream px-2 py-1 text-xs text-ink">DEMO</span></div><GlassButton tone="light" onClick={clear} disabled={!chat.length && !question}><RotateCcw size={15} /> Clear conversation</GlassButton></header>
    <div className="mx-auto max-w-3xl"><div ref={messages} className={`${chat.length ? 'max-h-[470px] overflow-auto' : ''} min-h-[300px] py-5`} role="log" aria-label="Assistant conversation">{!chat.length ? <div className="mx-auto max-w-xl py-7 text-center sm:py-12"><div className="relative mx-auto size-24"><Photo src="/cricket/assistant-ball.webp" alt="Red leather cricket ball on turf" className="size-full rounded-[26px] border-4 border-white object-cover shadow-lg" /><span className="absolute -right-2 -bottom-1 grid size-8 place-items-center rounded-full bg-mustard text-ink shadow-md"><Sparkles size={17} /></span></div><p className="mt-5 text-sm font-extrabold text-forest">Your cricket companion</p><h1 className="mt-2 text-4xl font-extrabold tracking-[-.055em] sm:text-5xl">What’s on your cricket mind?</h1><p className="mt-3 text-sm leading-6 text-muted">Ask about the demo scores, game rules, or how predictions work.</p><div className="mt-5 grid gap-2 sm:grid-cols-2">{ideas.map(idea => <GlassButton key={idea} tone="light" onClick={() => send(idea)}>{idea}</GlassButton>)}</div></div> : <><h1 className="sr-only">Ask AI</h1><ul className="space-y-3">{chat.map((item, i) => <li key={i} className={`max-w-[92%] rounded-2xl px-4 py-3 text-sm leading-6 break-words ${item.own ? 'ml-auto bg-cream' : 'border border-line bg-white'}`}><b className="block">{item.own ? 'You' : 'Krikbuzz Assistant'}</b>{item.text}</li>)}</ul>{loading && <p className="mt-3 flex items-center gap-2 text-sm font-bold text-forest"><span className="size-2 animate-pulse rounded-full bg-forest" /> Preparing a demo response…</p>}</>}</div>
    <form className="flex gap-2 rounded-2xl border border-line bg-white p-2 shadow-sm" onSubmit={e => { e.preventDefault(); send(question) }}><input ref={input} className={`${field} border-transparent`} aria-label="Ask a cricket question" placeholder="Ask a cricket question…" maxLength={400} value={question} onChange={e => setQuestion(e.target.value)} /><GlassButton type="submit" tone="ink" aria-label="Send question" disabled={loading || !question.trim()}><ArrowUp size={19} /></GlassButton></form><p className="mt-3 text-center text-sm text-muted">Scripted demo responses only. No live feed or external AI service.</p></div>
  </section></div>
}

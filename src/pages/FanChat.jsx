import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { Hash, Radio, Send, UsersRound } from 'lucide-react'
import { fans, teams } from '../data/demoData'
import { useDemo } from '../data/demoState'
import { api } from '../services/api'
import ChatMessage from '../components/ChatMessage'
import GlassButton from '../components/GlassButton'
import { Avatar, Empty, field, Heading, panel, Photo, wrap } from '../components/UI'

export default function FanChat() {
  const { matches, messages, send, muted, backendOnline } = useDemo()
  const [params, setParams] = useSearchParams()
  const [draft, setDraft] = useState('')
  const [serverMsgs, setServerMsgs] = useState([])
  const room = matches.find(m => m.id === params.get('room')) || matches[0]
  useEffect(() => {
    if (!room?.isBackend || !backendOnline) { setServerMsgs([]); return }
    api.chat(room.id)
      .then((res) => {
        if (Array.isArray(res?.messages)) {
          setServerMsgs(res.messages.map(m => ({
            id: m.id,
            name: m.username,
            initials: (m.username || 'FN').slice(0, 2).toUpperCase(),
            text: m.text,
            time: new Date(m.createdAt || Date.now()).getTime(),
            color: 'bg-[#e5edff] text-[#254789]',
          })))
        }
      })
      .catch(() => {})
  }, [room?.id, room?.isBackend, backendOnline])
  const rawList = room?.isBackend && backendOnline ? [...serverMsgs, ...(messages[room.id] || [])] : (messages[room.id] || [])
  const deduped = Array.from(new Map(rawList.map(m => [m.id, m])).values())
  const list = deduped.filter(m => m.own || !muted.includes(m.name))
  const online = fans.filter(f => !muted.includes(f.name) && list.some(m => m.name === f.name && !m.own))
  const scroll = useRef(null)
  useEffect(() => { if (scroll.current) scroll.current.scrollTop = scroll.current.scrollHeight }, [room.id, list.length])
  async function submit(e) { e.preventDefault(); if (draft.trim()) { const ok = await send(room.id, draft.trim()); if (ok !== false) setDraft('') } }
  return <div className={`${wrap} py-8 sm:py-11`}><Heading kicker="The Fan Stand" title="Fan Chat" desc="Talk through the match with the crowd. Messages stay in this demo session." /><div className="grid gap-4 lg:grid-cols-[210px_minmax(0,1fr)_190px] xl:grid-cols-[230px_minmax(0,1fr)_220px]">
    <aside className="rounded-2xl bg-ink p-3 text-white sm:p-4"><h2 className="mb-3 px-2 text-sm font-extrabold tracking-widest text-mustard uppercase">Match rooms</h2><div className="grid grid-cols-2 gap-1 sm:grid-cols-3 lg:grid-cols-1">{matches.map(m => <button key={m.id} onClick={() => { setParams({ room: m.id }); setDraft('') }} aria-pressed={room.id === m.id} className={`flex min-h-11 items-center gap-2 rounded-xl px-2.5 text-left text-sm font-bold ${room.id === m.id ? 'bg-cream text-ink' : 'hover:bg-white/10'}`}><Hash size={16} className="shrink-0" /> {m.sides.join(' vs ')}</button>)}</div></aside>
    <section className={`${panel} min-w-0 overflow-hidden`}><div className="relative isolate flex flex-wrap items-center justify-between gap-2 overflow-hidden bg-ink p-4 text-white sm:p-5"><Photo src="/cricket/stadium.webp" alt="" className="absolute inset-0 -z-20 h-full w-full object-cover object-[center_65%]" /><div className="absolute inset-0 -z-10 bg-ink/85" /><div><h2 className="text-lg font-extrabold">{room.sides.map(s => teams[s][0]).join(' vs ')}</h2><p className="mt-1 text-sm text-cream">{online.length} demo fans online · {room.series}</p></div>{room.status === 'Live' && <span className="inline-flex items-center gap-1.5 rounded-full border border-white/40 bg-ink/75 px-2.5 py-1 text-xs font-extrabold backdrop-blur"><Radio size={14} className="text-[#ff9a8a]" /> LIVE · DEMO</span>}</div><div ref={scroll} className="h-[340px] overflow-y-auto p-4 sm:p-5"><ol role="log" aria-label="Room messages" className="space-y-4">{list.map(m => <ChatMessage key={m.id} message={m} />)}</ol>{!list.length && <Empty>No messages in this room yet. Start the conversation.</Empty>}</div><form onSubmit={submit} className="flex gap-2 border-t border-line p-3 sm:p-4"><input className={field} aria-label="Message" placeholder="Talk cricket…" maxLength={350} value={draft} onChange={e => setDraft(e.target.value)} /><GlassButton type="submit" aria-label="Send message" disabled={!draft.trim()}><Send size={17} /></GlassButton></form></section>
    <aside className={`${panel} p-4`}><h2 className="mb-3 flex items-center gap-2 text-sm font-extrabold"><UsersRound size={18} /> Online fans ({online.length})</h2>{online.length ? <ul className="flex flex-wrap gap-3 lg:flex-col">{online.map(f => <li className="flex items-center gap-2 text-sm font-bold" key={f.name}><Avatar fan={f} className="size-8!" />{f.name}</li>)}</ul> : <p className="text-sm text-muted">No demo fans in this room.</p>}</aside>
  </div></div>
}

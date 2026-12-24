import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { LockKeyhole, Zap } from 'lucide-react'
import { roundFor, useDemo } from '../data/demoState'
import { pickOptions, teams, totalBalls } from '../data/demoData'
import { Empty, Eyebrow, field, panel, wrap } from '../components/UI'
import GlassButton from '../components/GlassButton'
import PredictionCard from '../components/PredictionCard'

export default function Predictions() {
  const { matches, lock, picks, points } = useDemo()
  const [params, setParams] = useSearchParams()
  const [selection, setSelection] = useState({})
  const available = matches.filter(m => m.status === 'Live' && roundFor(m) * 6 < totalBalls(m))
  const m = available.find(x => x.id === params.get('match')) || available[0]
  const round = m ? roundFor(m) : 0
  const key = `${m?.id}-${round}`
  const locked = picks.find(p => p.match === m?.id && p.round === round)
  const choice = locked?.choice ?? selection[key]
  return <div className={`${wrap} py-8 sm:py-11`}><div className="grid items-start gap-4 lg:grid-cols-[2fr_1fr]">
    <section className="relative isolate overflow-hidden rounded-3xl bg-ink p-5 text-white shadow-lg sm:p-9"><img src="/cricket/stumps.webp" alt="" className="absolute inset-0 -z-20 h-full w-full object-cover object-center opacity-45" /><div className="absolute inset-0 -z-10 bg-[linear-gradient(130deg,#102a43ee,#134333dd_78%,#176b45cc)]" /><Zap aria-hidden="true" className="absolute -top-7 -right-8 -z-10 size-64 rotate-12 text-white/10" strokeWidth={1} /><Eyebrow className="text-mustard">Predict &amp; play · Demo</Eyebrow><h1 className="mt-2 text-4xl font-extrabold tracking-tight sm:text-5xl">Call the next over.</h1><p className="mt-3 text-cream">Read the game. Pick your range. Earn 100 points for a correct call.</p>
      {m ? <><div className="my-5 flex flex-wrap items-center justify-between gap-3"><select aria-label="Prediction fixture" value={m.id} onChange={e => setParams({ match: e.target.value })} className={`${field} w-full! sm:w-auto!`}>{available.map(x => <option key={x.id} value={x.id}>{x.sides.map(s => teams[s][0]).join(' vs ')}</option>)}</select><span className="rounded-full border border-white/35 bg-white/10 px-3 py-2 text-sm font-bold">Over {round + 1}</span></div><div className="grid gap-3 sm:grid-cols-3">{pickOptions.map((opt, i) => <PredictionCard key={opt.label} option={opt} selected={choice === i} disabled={!!locked} onClick={() => setSelection(s => ({ ...s, [key]: i }))} />)}</div><GlassButton className="mt-5" disabled={choice == null || !!locked} onClick={() => lock(m, choice)}><LockKeyhole size={16} />{locked ? 'Prediction locked' : 'Lock prediction'}</GlassButton>{locked && <p className="mt-3 text-sm text-[#ffeaf2]">Your pick is in. It will settle once the demo over ends.</p>}</> : <p className="mt-6 rounded-xl border border-white/30 p-4">No demo overs are open for predictions.</p>}
    </section>
    <aside className={`${panel} p-6`}><Eyebrow className="text-brick">Your points</Eyebrow><p className="mt-1 text-4xl font-extrabold">{points}</p><p className="mt-2 text-sm leading-6 text-muted">A correct pick earns 100 points. Incorrect or unfinished overs earn none. Advance play in <Link className="font-bold text-brick underline" to="/admin">Demo admin</Link>.</p><h2 className="mt-6 border-t border-line pt-5 text-lg font-extrabold">Popular fan picks</h2><p className="mb-3 text-sm text-muted">Sample fan votes</p>{pickOptions.map(o => <div key={o.label} className="mb-3"><div className="mb-1 flex justify-between text-sm font-bold"><span>{o.label}</span><span>{o.percent}%</span></div><div className="h-2 rounded-full bg-paper"><div className="h-full rounded-full bg-brick" style={{ width: `${o.percent}%` }} /></div></div>)}</aside>
  </div><section className={`${panel} mt-5 p-5 sm:p-6`}><h2 className="mb-4 text-2xl font-extrabold">Prediction history</h2>{picks.length ? <ul className="divide-y divide-line">{picks.map(p => <li className="flex flex-wrap justify-between gap-2 py-3 text-sm" key={`${p.match}-${p.round}`}><b>{matches.find(x => x.id === p.match)?.sides.join(' vs ')} · Over {p.round + 1}</b><span>{pickOptions[p.choice].label}</span><b className="text-forest">{p.void ? 'Over not completed' : p.points === null ? 'Pending' : `${p.points} pts`}</b></li>)}</ul> : <Empty>No picks yet. Lock your first prediction to start your history.</Empty>}</section></div>
}

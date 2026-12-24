import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { Empty, field, Filter, Heading, panel, wrap } from '../components/UI'
import Scoreboard from '../components/Scoreboard'
import GlassButton from '../components/GlassButton'
import { useDemo } from '../data/demoState'
import { overs, teams, totalBalls } from '../data/demoData'

const shot = { 0: 'No run. Good length, defended back to the bowler.', 1: 'A quick single into the leg side.', 2: 'Worked into the gap. They come back for two.', 4: 'FOUR! Timed through the covers.', 6: 'SIX! Picked up cleanly over the rope.', W: 'WICKET! A breakthrough for the fielding side.' }
export default function MatchCentre() {
  const { matches } = useDemo()
  const { id } = useParams()
  const navigate = useNavigate()
  const [tab, setTab] = useState('Commentary')
  const m = id ? matches.find(x => x.id === id) : matches.find(x => x.status === 'Live') || matches[0]
  if (!m) return <div className={`${wrap} py-12`}><Heading title="Match not found" /><GlassButton to="/live">Browse matches</GlassButton></div>
  const players = teams[m.sides[0]]?.[2] || [m.striker || 'Batter 1', m.nonStriker || 'Batter 2']
  const strikerName = m.striker || players[0]
  const nonStrikerName = m.nonStriker || players[1]
  const bowler = m.currentBowler || teams[m.sides[1]]?.[2]?.[3] || 'Bowler'
  const rpo = m.runRate != null && m.isBackend ? Number(m.runRate).toFixed(2) : (m.balls ? (m.runs * 6 / m.balls).toFixed(2) : '0.00')
  const needed = m.requiredRunRate != null ? Number(m.requiredRunRate).toFixed(2) : (m.status === 'Live' && m.target ? (Math.max(0, m.target - m.runs) * 6 / Math.max(1, totalBalls(m) - m.balls)).toFixed(2) : '—')
  const events = [...(m.played || []), ...(!m.played?.length ? (m.recent || []).map((ball, i) => ({ ball, at: Math.max(1, m.balls - m.recent.length + i + 1) })) : [])].reverse()
  const first = Math.floor((m.runs || 0) * .34)
  const second = Math.floor((m.runs || 0) * .23)
  return <div className={`${wrap} py-8 sm:py-11`}>
    <Heading kicker="The score desk" title="Match Centre" desc="Ball-by-ball coverage for simulated fixtures."><select aria-label="Select fixture" className={`${field} w-full sm:w-auto`} value={m.id} onChange={e => { setTab('Commentary'); navigate(`/match/${e.target.value}`) }}>{matches.map(x => <option key={x.id} value={x.id}>{x.sides.join(' vs ')} · {x.series}</option>)}</select></Heading>
    <Scoreboard match={m} runRate={rpo} />
    <div className="my-5"><Filter values={['Commentary', 'Scorecard', 'Statistics']} selected={tab} set={setTab} label="Match view" /></div>
    {m.status === 'Upcoming' ? <Empty>Play hasn’t started. Check the fixture time above or visit the match’s fan room.</Empty> : <div className="grid items-start gap-4 lg:grid-cols-[2fr_1fr]">
      <section className={`${panel} p-5 sm:p-6`}>
        <h2 className="mb-4 text-2xl font-extrabold tracking-tight">{tab === 'Commentary' ? 'Ball by ball' : tab}</h2>
        {tab === 'Commentary' && (events.length ? <ol className="divide-y divide-line">{events.map((e, idx) => <li key={e.seq || `${e.at}-${idx}`} className="flex items-start gap-3 py-3 text-sm"><b className="min-w-10">{e.over ? `${e.over - 1}.${e.ballNo}` : `${Math.floor((e.at - 1) / 6)}.${(e.at - 1) % 6 + 1}`}</b><span className={`grid size-7 shrink-0 place-items-center rounded-full font-extrabold ${e.ball === 'W' ? 'bg-[#ffe6df] text-brick' : 'bg-[#e7f4ed] text-forest'}`}>{e.ball}</span><p className="leading-7">{e.commentary || shot[e.ball] || 'Delivery bowled.'}</p></li>)}</ol> : <Empty>No deliveries yet. Start the simulation from Demo admin.</Empty>)}
        {tab === 'Scorecard' && <><p className="mb-3 text-sm text-muted">{teams[m.sides[0]]?.[0] || m.sides[0]} batting summary · Demo innings</p><table className="w-full text-left text-sm"><thead className="bg-paper"><tr><th className="p-2">Batter</th><th className="p-2 text-right">Runs</th></tr></thead><tbody>{[[strikerName, first], [nonStrikerName, second], ['Rest of innings & extras', Math.max(0, m.runs - first - second)], ['Total', m.runs]].map(([a, b]) => <tr key={a} className="border-b border-line"><td className="p-2 font-bold">{a}</td><td className="p-2 text-right">{b}</td></tr>)}</tbody></table></>}
        {tab === 'Statistics' && <dl className="grid grid-cols-2 gap-3">{[['Current run rate', rpo], ['Required run rate', needed], ['Wickets fallen', m.wickets], ['Extras', m.extras ?? 0]].map(([a, b]) => <div key={a} className="rounded-xl bg-paper p-3"><dt className="text-sm text-muted">{a}</dt><dd className="text-2xl font-extrabold">{b}</dd></div>)}</dl>}
      </section>
      <aside className={`${panel} p-5`}><h2 className="text-lg font-extrabold">Recent deliveries</h2><div className="mt-3 flex flex-wrap gap-2">{m.recent.length ? m.recent.map((ball, i) => <span key={i} className={`grid size-8 place-items-center rounded-full text-sm font-extrabold ${ball === 'W' ? 'bg-[#ffe7df] text-brick' : 'bg-[#e7f4ed] text-forest'}`}>{ball}</span>) : <p className="text-sm text-muted">No balls bowled yet.</p>}</div><dl className="mt-5 space-y-2 border-t border-line pt-4 text-sm">{[['Striker', strikerName], ['Non-striker', nonStrikerName], ['Featured bowler', bowler], ['Run rate', rpo]].map(([k, v]) => <div className="flex flex-wrap justify-between gap-2" key={k}><dt className="text-muted">{k}</dt><dd className="font-bold">{v}</dd></div>)}</dl></aside>
    </div>}
    <div className="mt-5 flex flex-wrap gap-3"><GlassButton to={`/fan-chat?room=${m.id}`} tone="light">Open fan room</GlassButton>{m.status === 'Live' && <GlassButton to={`/predictions?match=${m.id}`}>Predict the next over</GlassButton>}</div>
  </div>
}

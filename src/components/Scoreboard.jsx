import { Flag, Photo, Status } from './UI'
import { matchNote, overs, teams, totalBalls } from '../data/demoData'

export default function Scoreboard({ match: m, runRate }) {
  return <section className="relative isolate overflow-hidden rounded-3xl bg-ink p-5 text-white shadow-lg sm:p-8">
    <Photo src="/cricket/action-main.webp" alt="Cricket batter in whites driving the ball through the air" className="absolute inset-y-0 right-0 -z-20 h-full w-full object-cover object-[center_40%] md:w-[60%]" />
    <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,#102a43_37%,#102a43d9_56%,#102a4320_100%)] max-md:bg-[#102a43d6]" />
    <svg viewBox="0 0 190 220" fill="none" aria-hidden="true" className="pointer-events-none absolute top-1/2 left-[54%] -z-10 hidden w-48 -translate-y-1/2 rotate-[24deg] text-[#f4e9d2]/30 lg:block"><rect x="54" y="13" width="82" height="194" rx="3" stroke="currentColor" strokeWidth="2"/><path d="M40 45h110m-110 130h110M68 13v46m54-46v46m-54 103v45m54-45v45M85 30h20m-20 160h20" stroke="currentColor" strokeWidth="2"/></svg>
    <div className="max-w-[650px]">
    <div className="relative flex flex-wrap items-center justify-between gap-2"><Status status={m.status} /><span className="text-sm font-bold text-[#d0eee0]">{m.series} · {m.venue}</span></div>
    <div className="relative my-6 grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-8">{m.sides.map((s, i) => <div key={s} className={`flex min-w-0 flex-col ${i ? 'col-start-3 row-start-1 items-end text-right' : 'col-start-1 row-start-1'}`}><div className={`flex flex-wrap items-center gap-2 ${i ? 'justify-end' : ''}`}><Flag team={s} /><span className="font-extrabold sm:text-xl">{teams[s][0]}</span></div><strong className="mt-1 text-3xl font-extrabold tracking-tight sm:text-5xl">{m.status === 'Upcoming' ? '—' : i ? `${m.target - 1}/7` : `${m.runs}/${m.wickets}`}</strong>{m.status !== 'Upcoming' && <span className="mt-1 text-sm text-[#cceadb]">{overs(i ? totalBalls(m) : m.balls)} overs</span>}</div>)}<span className="col-start-2 row-start-1 rounded-full border border-white/25 bg-white/10 px-2.5 py-2 text-xs font-extrabold">VS</span></div>
    <div className="relative flex flex-wrap justify-between gap-2 border-t border-white/30 pt-4 text-sm font-extrabold text-[#f6eac9]"><p>{matchNote(m)}</p>{m.status !== 'Upcoming' && <p>Run rate <span className="ml-1 text-white">{runRate}</span></p>}</div>
    </div>
  </section>
}

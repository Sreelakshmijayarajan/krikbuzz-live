import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router'
import { matchNote, overs, teams, totalBalls } from '../data/demoData'
import { Flag, panel, Photo, Status } from './UI'

export default function MatchCard({ match, photo }) {
  const started = match.status !== 'Upcoming'
  return <Link to={`/match/${match.id}`} className={`${panel} group flex min-w-0 flex-col p-4 transition hover:-translate-y-0.5 hover:border-coral sm:p-5`}>
    {photo && <div className="mb-4 h-28 overflow-hidden rounded-xl bg-ink sm:h-32"><Photo src={`/cricket/${photo}.webp`} alt={photo === 'stadium' ? 'Floodlit cricket stadium' : 'Batter following through on a cricket shot'} className={`h-full w-full object-cover transition-transform duration-300 group-hover:scale-105 ${photo === 'stadium' ? 'object-[center_65%]' : 'object-[right_40%]'}`} /></div>}
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2"><Status status={match.status} /><span className="text-sm font-bold text-muted">{match.series}</span></div>
    <div className="space-y-2.5">{match.sides.map((team, i) => <div key={team} className="flex items-center justify-between gap-2"><div className="flex min-w-0 items-center gap-2.5"><Flag team={team} small /><span className="text-sm font-extrabold sm:text-base">{teams[team][0]}</span></div>{started && <div className="shrink-0 text-right"><b className="text-lg leading-none tracking-tight">{i ? `${match.target - 1}/7` : `${match.runs}/${match.wickets}`}</b><span className="ml-1.5 text-sm text-muted">({overs(i ? totalBalls(match) : match.balls)})</span></div>}</div>)}</div>
    <div className="mt-4 flex items-center justify-between gap-2 border-t border-line pt-3"><span className={`text-sm font-extrabold ${match.status === 'Live' ? 'text-brick' : 'text-forest'}`}>{matchNote(match)}</span><ArrowUpRight size={17} className="shrink-0 text-muted group-hover:text-brick" /></div>
  </Link>
}

import { useState } from 'react'
import { Radio, Search } from 'lucide-react'
import { useDemo } from '../data/demoState'
import { teams } from '../data/demoData'
import { Empty, field, Filter, Heading, wrap } from '../components/UI'
import MatchCard from '../components/MatchCard'

export default function LiveMatches() {
  const { matches } = useDemo()
  const [filter, setFilter] = useState('All matches')
  const [query, setQuery] = useState('')
  const results = matches.filter(m => (filter === 'All matches' || m.status === filter) && [m.format, m.venue, ...m.sides, ...m.sides.map(s => teams[s][0])].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
  return <div className={`${wrap} py-8 sm:py-12`}>
    <div className="relative isolate mb-6 overflow-hidden rounded-3xl bg-[#183c30] p-6 text-white shadow-lg sm:p-9"><img src="/cricket/action-feature.webp" alt="" className="absolute inset-0 -z-20 h-full w-full object-cover object-center" /><div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#0b261d]/95 via-[#102a43]/80 to-[#183c30]/55" /><div className="flex items-center gap-2 text-sm font-extrabold tracking-widest text-[#c2f2d6] uppercase"><Radio size={18} /> The fixture desk</div><h1 className="mt-3 text-4xl font-extrabold tracking-tight sm:text-5xl">Live matches</h1><p className="mt-2 max-w-lg text-sm leading-6 text-[#d5f3e3]">Browse the demo fixture list, jump into a scorecard, or see what’s coming up next.</p><p className="mt-4 inline-flex items-center gap-2 rounded-full bg-coral/90 px-3 py-1 text-xs font-extrabold tracking-wider uppercase"><span className="size-2 rounded-full bg-white" /> {matches.filter(m => m.status === 'Live').length} live in play</p></div>
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><Filter values={['All matches', 'Live', 'Upcoming', 'Completed']} selected={filter} set={setFilter} label="Match status" /><label className="relative w-full sm:w-60"><Search size={17} className="absolute top-3.5 left-3 text-muted" /><input aria-label="Filter by team, venue or format" className={`${field} pl-9`} placeholder="Team, venue or format" value={query} onChange={e => setQuery(e.target.value)} /></label></div>
    <h2 className="mb-4 text-lg font-extrabold">{results.length} {results.length === 1 ? 'match' : 'matches'}</h2>
    {results.length ? <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{results.map(m => <MatchCard key={m.id} match={m} />)}</div> : <Empty>No fixtures match your filters.</Empty>}
  </div>
}

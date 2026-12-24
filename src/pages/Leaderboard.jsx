import { useEffect, useState } from 'react'
import { Award, Crown, Trophy } from 'lucide-react'
import { fans } from '../data/demoData'
import { guest, useDemo } from '../data/demoState'
import { api } from '../services/api'
import { Avatar, Filter, Heading, panel, wrap } from '../components/UI'
import LeaderboardTable from '../components/LeaderboardTable'

export default function Leaderboard() {
  const [filter, setFilter] = useState('Weekly')
  const { profile, points, backendOnline } = useDemo()
  const [liveRows, setLiveRows] = useState([])

  useEffect(() => {
    if (!backendOnline) return
    api.leaderboard('demo')
      .then((res) => {
        if (Array.isArray(res?.leaderboard)) {
          setLiveRows(
            res.leaderboard.map((r) => ({
              name: r.name,
              initials: (r.name || 'FN').slice(0, 2).toUpperCase(),
              overall: r.totalPoints,
              weekly: r.totalPoints,
              move: 0,
              own: profile?.id && r.userId === profile.id,
            }))
          )
        }
      })
      .catch(() => {})
  }, [backendOnline, profile?.id])

  const name = (profile || guest).name
  const period = filter.toLowerCase()
  const baseRows = liveRows.length > 0 ? [...liveRows, ...fans] : [...fans, { name, initials: name.slice(0, 2).toUpperCase(), overall: points, weekly: points, move: 0, own: true }]
  const rows = baseRows.sort((a, b) => b[period] - a[period])
  return <div className={`${wrap} py-8 sm:py-11`}><Heading kicker="Fan standings" title="Leaderboard" desc="The fans who read the game best. Rankings use demo points."><Filter values={['Weekly', 'Overall']} selected={filter} set={setFilter} label="Ranking period" /></Heading>
    <section aria-label="Top three" className="relative isolate mb-5 overflow-hidden rounded-3xl bg-ink px-3 pt-7 text-white shadow-lg sm:px-8"><img src="/cricket/stadium.webp" alt="" className="absolute inset-0 -z-20 h-full w-full object-cover object-center opacity-35" /><div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,#245c4dcc,#102a43f0_78%)]" />
      <div className="mb-5 flex items-center justify-center gap-2 text-sm font-extrabold tracking-[.14em] uppercase text-mustard"><Trophy size={19} /> {filter} podium</div>
      <ol className="mx-auto grid max-w-3xl grid-cols-3 items-end gap-1.5 text-center sm:gap-4">{[1, 0, 2].map(i => <li key={i} className={`flex min-w-0 flex-col items-center justify-center rounded-t-[20px] border border-white/40 px-1 py-4 ${i === 0 ? 'min-h-[205px] bg-mustard text-ink sm:min-h-[255px]' : i === 1 ? 'min-h-[177px] bg-[#dce9ee] text-ink sm:min-h-[210px]' : 'min-h-[165px] bg-cream text-ink sm:min-h-[190px]'}`}>
        <span className="mb-2 inline-flex items-center justify-center gap-1 rounded-full bg-ink px-2 py-1 text-xs font-extrabold text-white">{i === 0 ? <Crown size={14} className="text-mustard" /> : <Award size={14} />} #{i + 1}</span>
        <Avatar fan={rows[i]} className={`border-2 border-white shadow-md ${i === 0 ? 'size-16! sm:size-24!' : 'size-12! sm:size-[74px]!'}`} /><strong className="mt-2 text-sm break-all sm:text-base">{rows[i].name}</strong><span className="mt-0.5 text-sm font-bold">{rows[i][period].toLocaleString()} pts</span>
      </li>)}</ol>
    </section>
    <p className="mb-3 text-sm text-muted">Player portraits are used as avatars for fictional demo fans.</p>
    <div className={`${panel} overflow-hidden`}><LeaderboardTable rows={rows} period={period} /></div>
  </div>
}

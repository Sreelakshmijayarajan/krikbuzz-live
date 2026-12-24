import { Link } from 'react-router'
import { ArrowRight, ArrowUpRight, CalendarDays, MessageCircle, Radio, Sparkles, Trophy, Zap } from 'lucide-react'
import { motion } from 'framer-motion'
import { useDemo } from '../data/demoState'
import { fans, matchNote, news, overs } from '../data/demoData'
import { Avatar, Empty, Eyebrow, Flag, panel, Photo, wrap } from '../components/UI'
import GlassButton from '../components/GlassButton'
import MatchCard from '../components/MatchCard'

function SectionTitle({ icon: Icon, title, description, target, action }) {
  return <div className="mb-4 flex flex-wrap items-end justify-between gap-x-4 gap-y-2"><div><div className="flex items-center gap-2.5"><span className="grid size-9 place-items-center rounded-lg bg-[#ffe9e1] text-brick"><Icon size={20} /></span><h2 className="text-2xl font-extrabold tracking-[-.045em] sm:text-[29px]">{title}</h2></div>{description && <p className="mt-1.5 text-sm text-muted">{description}</p>}</div>{target && <Link to={target} className="inline-flex min-h-11 items-center gap-2 text-sm font-extrabold text-brick hover:underline">{action}<ArrowRight size={16} /></Link>}</div>
}

export default function Home() {
  const { matches } = useDemo()
  const live = matches.filter(m => m.status === 'Live')
  const featured = live[0] || matches.find(m => m.status === 'Completed')
  const upcoming = matches.filter(m => m.status === 'Upcoming')
  const track = [...live, ...upcoming, ...matches.filter(m => m.status === 'Completed')].slice(0, 3)
  return <div className={`${wrap} pt-5 sm:pt-7`}>
    <section className="relative isolate overflow-hidden rounded-[26px] bg-ink text-white shadow-[0_14px_36px_#102a4329] sm:rounded-[32px]">
      <Photo src="/cricket/stadium.webp" alt="" fallback={<Radio size={42} />} fetchPriority="high" className="absolute inset-0 -z-20 h-full w-full object-cover object-[65%_62%]" />
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,#06192aee_0%,#071b2bb2_43%,#061a2810_85%)] max-md:bg-[linear-gradient(90deg,#06192af2,#071b2b7a)]" />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-36 bg-gradient-to-t from-[#06192acd] to-transparent" />
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.32 }} className="relative px-5 pt-12 pb-8 sm:px-12 sm:pt-[72px] sm:pb-[78px] lg:px-[62px]">
        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/30 bg-ink/55 px-3 py-1.5 text-xs font-extrabold tracking-[.12em] text-white backdrop-blur-md"><Radio size={14} className="text-mustard" /> THE CRICKET FAN EXPERIENCE</div>
        <h1 className="max-w-[630px] text-[clamp(2.7rem,6vw,5.7rem)] leading-[.99] font-extrabold tracking-[-.075em]">Every Ball<br /><span className="text-mustard">Has a Story.</span></h1>
        <p className="mt-5 max-w-[410px] text-[15px] leading-7 font-semibold text-[#f2f1e7] sm:text-base">Follow the scores, call the next over, and get closer to the game with fans who feel it too.</p>
        <div className="mt-7 flex flex-wrap gap-3"><GlassButton to="/live" className="min-h-12 px-5"><Radio size={18} /> Explore Matches <ArrowRight size={17} /></GlassButton><GlassButton to="/predictions" tone="glass" className="min-h-12 px-5"><Zap size={17} /> Make a Prediction</GlassButton></div>
      </motion.div>
      {featured && <Link to={`/match/${featured.id}`} className="relative mx-5 mb-5 block max-w-[310px] rounded-2xl border border-white/35 bg-[#102a43]/90 p-4 shadow-xl backdrop-blur-xl transition hover:bg-ink sm:mx-12 lg:absolute lg:right-7 lg:bottom-7 lg:m-0 lg:w-[285px]"><div className="flex items-center justify-between gap-3"><span className="flex items-center gap-2 text-xs font-extrabold tracking-wider text-white"><span className="size-2 rounded-full bg-coral" /> {featured.status === 'Live' ? 'LIVE MATCH · DEMO' : 'MATCH RESULT · DEMO'}</span><ArrowUpRight size={16} /></div><div className="mt-3 flex items-center justify-between gap-2"><div className="flex items-center gap-1.5">{featured.sides.map(s => <Flag key={s} team={s} small />)}<span className="ml-1 text-sm font-bold">{featured.sides.join(' v ')}</span></div><b className="text-xl tracking-tight">{featured.runs}/{featured.wickets}</b></div><p className="mt-2 border-t border-white/20 pt-2 text-sm font-bold text-[#f6e9c7]">{matchNote(featured)} · {overs(featured.balls)} ov</p></Link>}
    </section>
    <section className="mt-8 sm:mt-10"><SectionTitle icon={Radio} title="Match Pulse" description="Live demo scores and featured fixtures from the match desk." target="/live" action="View all matches" /><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 sm:gap-4">{track.map((m, i) => <MatchCard key={m.id} match={m} photo={i === 0 ? 'batting-close' : i === 1 ? 'action-feature' : 'stadium'} />)}</div></section>
    <section className="mt-9 grid gap-4 lg:grid-cols-[1.2fr_1fr]">
      <div className="relative isolate overflow-hidden rounded-3xl bg-cream p-6 sm:p-8"><div aria-hidden="true" className="absolute -right-8 -bottom-14 -z-10 grid size-64 place-items-center rounded-full border-[26px] border-[#efd9a4]"><div className="size-28 rounded-full border-[16px] border-[#efd9a4]" /></div><Eyebrow className="text-forest">Predict &amp; play</Eyebrow><h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">Think you can call it?</h2><p className="mt-2 max-w-sm text-sm leading-6">Pick the next over’s run range, earn points, and see how you stack up against other fans.</p><GlassButton to="/predictions" tone="ink" className="mt-4">Play the prediction game <ArrowRight size={16} /></GlassButton></div>
      <div className={`${panel} p-5 sm:p-6`}><SectionTitle icon={Trophy} title="Top predictors" target="/leaderboard" action="Rankings" /><ol>{[...fans].sort((a,b) => b.weekly - a.weekly).slice(0,3).map((fan, i) => <li key={fan.name} className="flex items-center gap-2.5 border-t border-line py-2.5 text-sm"><b className="w-5 text-muted">{i + 1}</b><Avatar fan={fan} className="size-8!" /><b>{fan.name}</b><b className="ml-auto text-forest">{fan.weekly.toLocaleString()} pts</b></li>)}</ol></div>
    </section>
    <section className="mt-9"><SectionTitle icon={CalendarDays} title="Coming up" description="Make time for the next fixture." />{upcoming.length ? <div className="grid gap-4 sm:grid-cols-2">{upcoming.map(m => <MatchCard key={m.id} match={m} />)}</div> : <Empty>No upcoming fixtures in this demo.</Empty>}</section>
    <section className="mt-9"><SectionTitle icon={Trophy} title="Trending players" description="Standout performers lighting up the live fixtures." target="/leaderboard" action="Full leaderboard" /><div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 sm:gap-4">{[
      { name: 'R. Sharma', team: 'IND', role: 'Opener · 74* (46)', photo: '/cricket/player-2.webp' },
      { name: 'P. Cummins', team: 'AUS', role: 'Paceman · 2/21', photo: '/cricket/player-6.webp' },
      { name: 'J. Buttler', team: 'ENG', role: 'Keeper · 58 (34)', photo: '/cricket/player-9.webp' },
      { name: 'K. Williamson', team: 'NZ', role: 'Batter · 62* (49)', photo: '/cricket/player-10.webp' },
      { name: 'S. Afridi', team: 'PAK', role: 'Pacer · 3/28', photo: '/cricket/player-17.webp' },
    ].map(p => <article key={p.name} className={`${panel} group overflow-hidden p-2.5 transition hover:-translate-y-0.5 hover:shadow-lg`}><div className="aspect-[4/5] overflow-hidden rounded-xl bg-ink/10"><Photo src={p.photo} alt={p.name} className="h-full w-full object-cover object-top transition duration-300 group-hover:scale-105" /></div><div className="mt-2.5 px-1"><div className="flex items-center justify-between gap-1"><h3 className="truncate text-sm font-extrabold">{p.name}</h3><span className="rounded bg-cream px-1.5 py-0.5 text-[10px] font-extrabold text-ink">{p.team}</span></div><p className="mt-0.5 text-xs font-semibold text-muted">{p.role}</p></div></article>)}</div></section>
    <section className="mt-9"><SectionTitle icon={Radio} title="Around the wicket" description="Analysis and previews from our demo fixtures." /><div className="grid gap-4 md:grid-cols-3">{news.map(([tag, title, detail, id], i) => {
      const photos = ['/cricket/bat.webp', '/cricket/ball.webp', '/cricket/stumps.webp']
      return <article key={title} className={`${panel} group overflow-hidden`}><div className="h-44 overflow-hidden bg-ink/10"><Photo src={photos[i % photos.length]} alt={title} className="h-full w-full object-cover transition duration-300 group-hover:scale-105" /></div><div className="p-5"><Eyebrow className="text-brick">{tag}</Eyebrow><h3 className="mt-2 text-lg font-extrabold">{title}</h3><p className="mt-2 text-sm leading-6 text-muted">{detail}</p><Link className="mt-2 inline-flex min-h-11 items-center gap-2 text-sm font-extrabold text-brick hover:underline" to={`/match/${id}`}>Open match <ArrowUpRight size={15} /></Link></div></article>
    })}</div></section>
    <section className="mt-9 grid gap-4 sm:grid-cols-2">{[
      [MessageCircle, 'The Fan Stand', 'Find your match room and talk cricket with the crowd.', '/fan-chat', 'Join the conversation', 'bg-[#e8f4ec]'],
      [Sparkles, 'Meet the Krikbuzz assistant', 'Untangle the rules or get a quick read on a demo match.', '/ask-ai', 'Ask a question', 'bg-cream'],
    ].map(([Icon, title, desc, to, action, tint]) => <article key={to} className={`rounded-3xl p-6 ${tint}`}><Icon size={23} /><h2 className="mt-3 text-2xl font-extrabold tracking-tight">{title}</h2><p className="mt-2 text-sm">{desc}</p><Link to={to} className="mt-2 inline-flex min-h-11 items-center gap-2 text-sm font-extrabold hover:underline">{action}<ArrowRight size={15} /></Link></article>)}</section>
  </div>
}

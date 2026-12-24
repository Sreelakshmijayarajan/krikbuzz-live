import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { ArrowUpRight, Bell, Menu, Search, UserRound, X } from 'lucide-react'
import { teams } from '../data/demoData'
import { useDemo } from '../data/demoState'
import GlassButton from './GlassButton'
import { Brand, Empty, field, wrap } from './UI'

export const navigation = [['Home', '/'], ['Live Matches', '/live'], ['Match Centre', '/match'], ['Predictions', '/predictions'], ['Leaderboard', '/leaderboard'], ['Fan Chat', '/fan-chat'], ['Ask AI', '/ask-ai']]
const iconStyle = 'relative grid size-11 shrink-0 cursor-pointer list-none place-items-center rounded-xl text-ink transition hover:bg-paper [&::-webkit-details-marker]:hidden'
const floating = 'absolute top-[calc(100%+.5rem)] right-0 z-30 w-56 rounded-2xl border border-line bg-white/95 p-2 shadow-xl backdrop-blur-xl'

export default function Navbar() {
  const { matches, profile, saveProfile, unread, setUnread } = useDemo()
  const [mobile, setMobile] = useState(false)
  const [query, setQuery] = useState('')
  const dialog = useRef(null)
  const search = useRef(null)
  const bell = useRef(null)
  const user = useRef(null)
  const { pathname } = useLocation()
  useEffect(() => {
    setMobile(false)
    if (bell.current) bell.current.open = false
    if (user.current) user.current.open = false
    if (dialog.current?.open) dialog.current.close()
  }, [pathname])
  const searchItems = [...navigation.map(([name, to]) => ({ name, to })), ...matches.map(m => ({ name: m.sides.map(s => teams[s][0]).join(' vs '), to: `/match/${m.id}` }))]
  return <header className="sticky top-0 z-40 border-b border-line bg-ivory/90 backdrop-blur-xl">
    <div className={`${wrap} flex min-h-[72px] items-center justify-between gap-2 xl:gap-5`}>
      <Link to="/" aria-label="Krikbuzz Live — Home" className="shrink-0 max-[374px]:[&>span>span:last-child]:hidden"><Brand /></Link>
      <nav aria-label="Main navigation" className="hidden items-center gap-0.5 xl:flex">
        {navigation.map(([label, to]) => <NavLink end={to === '/'} key={to} to={to} className={({ isActive }) => `relative inline-flex min-h-11 items-center whitespace-nowrap rounded-lg px-2.5 text-sm font-extrabold transition hover:bg-paper ${isActive ? 'bg-[#e4efe6] text-forest' : 'text-muted'}`}>{label}</NavLink>)}
      </nav>
      <div className="flex shrink-0 items-center gap-0.5 sm:gap-1.5" onKeyDown={e => { if (e.key === 'Escape') { bell.current.open = false; user.current.open = false; setMobile(false); if (e.target.closest('details')) e.target.closest('details').querySelector('summary').focus() } }}>
        <button ref={search} aria-label="Search matches and pages" className={iconStyle} onClick={() => { setQuery(''); dialog.current.showModal(); dialog.current.querySelector('input').focus() }}><Search size={19} /></button>
        <details ref={bell} className="relative" onToggle={e => { if (e.currentTarget.open) { user.current.open = false; setUnread(false) } }}>
          <summary aria-label="Notifications" className={iconStyle}><Bell size={19} />{unread && <span className="absolute top-2 right-2 size-2 rounded-full border border-white bg-coral" />}</summary>
          <div className={`${floating} max-sm:-right-8`}><p className="px-3 pt-2 text-sm font-extrabold">Notifications</p><Link onClick={() => { bell.current.open = false }} to="/predictions" className="mt-1 block rounded-xl p-3 text-sm text-muted hover:bg-paper">Try the demo prediction game and call the next over.</Link></div>
        </details>
        <details ref={user} className="relative" onToggle={e => { if (e.currentTarget.open) bell.current.open = false }}>
          <summary aria-label="Profile menu" className={iconStyle}><UserRound size={19} /></summary>
          <div className={floating}><p className="px-3 py-2 text-sm font-extrabold">{profile?.name || 'Guest Fan'}</p>{[['My profile', '/profile'], ['Log in', '/login'], ['Sign up', '/signup'], ['Demo admin', '/admin']].filter(([, to]) => !profile || !['/signup', '/login'].includes(to)).map(([label, to]) => <Link key={to} onClick={() => { user.current.open = false }} to={to} className="flex min-h-11 items-center rounded-lg px-3 text-sm hover:bg-paper">{label}</Link>)}{profile && <button onClick={() => { saveProfile(null); user.current.open = false; user.current.querySelector('summary').focus() }} className="min-h-11 w-full rounded-lg px-3 text-left text-sm text-brick hover:bg-paper">Sign out</button>}</div>
        </details>
        {!profile && <GlassButton className="hidden! lg:inline-flex!" to="/login">Log in</GlassButton>}
        <button aria-label={mobile ? 'Close navigation' : 'Open navigation'} aria-expanded={mobile} aria-controls="mobile-nav" className={`${iconStyle} xl:hidden`} onClick={() => setMobile(!mobile)}>{mobile ? <X size={22} /> : <Menu size={22} />}</button>
      </div>
    </div>
    {mobile && <nav id="mobile-nav" aria-label="Mobile navigation" className={`${wrap} grid max-h-[65vh] grid-cols-2 gap-1 overflow-auto pb-4 xl:hidden`}>{navigation.map(([label, to]) => <NavLink onClick={() => setMobile(false)} end={to === '/'} key={to} to={to} className={({ isActive }) => `flex min-h-11 items-center rounded-xl px-3 text-sm font-bold ${isActive ? 'bg-[#e4efe6] text-forest' : 'hover:bg-paper'}`}>{label}</NavLink>)}</nav>}
    <dialog ref={dialog} aria-labelledby="search-title" onClose={() => search.current?.focus()} className="fixed inset-0 m-auto w-[min(92vw,520px)] rounded-3xl border border-line bg-white p-5 text-ink shadow-2xl backdrop:bg-ink/55">
      <div className="mb-3 flex items-center justify-between"><h2 id="search-title" className="text-xl font-extrabold">Search Krikbuzz</h2><button aria-label="Close search" className={iconStyle} onClick={() => dialog.current.close()}><X size={20} /></button></div>
      <input autoFocus aria-label="Search term" className={field} placeholder="Find a match, team or page…" value={query} onChange={e => setQuery(e.target.value)} />
      <div className="mt-3 max-h-[45vh] overflow-auto">{searchItems.filter(x => x.name.toLowerCase().includes(query.trim().toLowerCase())).map(x => <Link key={x.to} onClick={() => dialog.current.close()} to={x.to} className="flex min-h-11 items-center justify-between gap-2 rounded-lg px-3 text-sm font-bold hover:bg-paper">{x.name}<ArrowUpRight size={16} /></Link>)}{!searchItems.some(x => x.name.toLowerCase().includes(query.trim().toLowerCase())) && <Empty>No matches or pages found. Try a team name.</Empty>}</div>
    </dialog>
  </header>
}

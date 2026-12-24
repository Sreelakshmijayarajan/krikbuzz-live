import { useState } from 'react'
import { guest, useDemo } from '../data/demoState'
import { teams } from '../data/demoData'
import { Avatar, field, Heading, panel, wrap } from '../components/UI'
import GlassButton from '../components/GlassButton'

function EditProfile({ current, save }) {
  const [name, setName] = useState(current.name)
  const [favorite, setFavorite] = useState(current.favorite)
  return <form className={`${panel} space-y-4 p-5 sm:p-6`} onSubmit={e => { e.preventDefault(); save({ ...current, name: name.trim(), favorite }) }}><h2 className="text-xl font-extrabold">Edit profile</h2><label className="grid gap-1 text-sm font-bold">Display name<input className={field} required maxLength={32} value={name} onChange={e => setName(e.target.value)} /></label><label className="grid gap-1 text-sm font-bold">Favourite team<select className={field} value={favorite} onChange={e => setFavorite(e.target.value)}>{Object.entries(teams).map(([code, [team]]) => <option key={code} value={code}>{team}</option>)}</select></label><GlassButton type="submit" disabled={name.trim().length < 2}>Save demo profile</GlassButton></form>
}
export default function Profile() {
  const { profile, saveProfile, picks, points } = useDemo()
  const current = profile || guest
  return <div className={`${wrap} py-8 sm:py-11`}><Heading kicker="Your fan pass" title="Profile" desc="Your profile and activity stay in this session and reset when the page reloads." /> <div className="grid gap-4 md:grid-cols-[1fr_1.2fr]">
    <section className="relative isolate overflow-hidden rounded-3xl bg-[#183c30] p-6 text-white shadow-lg"><img src="/cricket/action-main.webp" alt="" className="absolute inset-0 -z-20 h-full w-full object-cover object-center opacity-35" /><div className="absolute inset-0 -z-10 bg-gradient-to-br from-[#0f2c22]/90 via-[#183c30]/85 to-[#102a43]/90" /><Avatar fan={{ initials: current.name.slice(0, 2).toUpperCase(), color: 'bg-[#d8f1df] text-[#183c30]' }} className="size-14!" /><h2 className="mt-3 text-2xl font-extrabold break-all">{current.name}</h2><p className="mt-1 text-sm break-all text-[#d5f3e3]">{current.email || 'Session profile'}</p><p className="mt-3 text-sm font-bold">Favourite team: {teams[current.favorite][0]}</p><div className="mt-5 flex flex-wrap gap-5 border-t border-white/25 pt-4 text-sm"><span><b className="block text-xl">{picks.length}</b> Predictions</span><span><b className="block text-xl">{points}</b> Points</span></div></section>
    <EditProfile key={`${current.name}-${current.email}-${current.favorite}`} current={current} save={saveProfile} /></div></div>
}

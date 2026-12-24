import { useState } from 'react'
import { ImageOff, UserRound } from 'lucide-react'
import { teams } from '../data/demoData'

export const wrap = 'mx-auto w-full max-w-[1360px] px-4 sm:px-8 lg:px-12'
export const panel = 'rounded-2xl border border-line bg-white shadow-[0_4px_18px_#35251206]'
export const field = 'min-h-11 w-full rounded-xl border border-[#d8d5ce] bg-white px-4 py-2 text-sm text-ink placeholder:text-muted'
export function Brand() {
  return <span className="inline-flex shrink-0 items-center gap-2.5"><span className="grid size-10 place-items-center rounded-xl bg-forest text-mustard shadow-sm"><svg viewBox="0 0 32 32" width="24" height="24" fill="none" aria-hidden="true"><path d="M5 26l9-9m2-2 8-9c1-1 3-1 4 0s1 3 0 4l-8 9zM7 22l4 4" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"/><circle cx="8" cy="9" r="3" fill="currentColor"/></svg></span><span className="text-[19px] font-extrabold tracking-[-.055em]">Krikbuzz<span className="ml-1 text-forest">Live</span></span></span>
}
export function Photo({ src, alt = '', className = '', fallback, fetchPriority, ...props }) {
  const [failed, setFailed] = useState('')
  return failed === src ? <span role={alt ? 'img' : undefined} aria-label={alt ? `${alt} (image unavailable)` : undefined} aria-hidden={!alt || undefined} className={`${className} grid place-items-center overflow-hidden bg-[#235542] text-white`}>{fallback || <ImageOff size={22} />}</span> : <img src={src} alt={alt} className={className} loading={fetchPriority === 'high' ? 'eager' : 'lazy'} fetchPriority={fetchPriority} decoding="async" onError={() => setFailed(src)} {...props} />
}
const badges = { IND: 'in', AUS: 'au', ENG: 'gb-eng', SA: 'za', NZ: 'nz', PAK: 'pk', WI: 'wi', SL: 'lk' }
export function Flag({ team, small = false }) { return <span aria-label={teams[team][0]} role="img" className={`grid shrink-0 place-items-center rounded-xl border border-line bg-white p-1 shadow-sm ${small ? 'size-8' : 'size-11'}`}><Photo src={`/cricket/${badges[team]}.svg`} className="size-full rounded-lg object-cover" fallback={<b className="text-xs">{team}</b>} /></span> }
export function Status({ status }) {
  const style = status === 'Live' ? 'bg-[#ffe9e4] text-[#9b2925]' : status === 'Upcoming' ? 'bg-[#fff1ca] text-[#614700]' : 'bg-[#e8f3ec] text-[#235940]'
  return <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-extrabold tracking-wide ${style}`}>{status === 'Live' && <i className="size-1.5 rounded-full bg-current" />} {status === 'Live' ? 'LIVE · DEMO' : status.toUpperCase()}</span>
}
export function Eyebrow({ children, className = '' }) { return <p className={`text-sm font-extrabold tracking-[.14em] uppercase ${className}`}>{children}</p> }
export function Heading({ kicker, title, desc, children }) { return <div className="mb-7 flex flex-wrap items-end justify-between gap-4"><div>{kicker && <Eyebrow className="mb-2 text-brick">{kicker}</Eyebrow>}<h1 className="text-4xl font-extrabold tracking-[-.055em] sm:text-5xl">{title}</h1>{desc && <p className="mt-3 max-w-2xl text-muted">{desc}</p>}</div>{children}</div> }
export function Filter({ values, selected, set, label }) { return <div aria-label={label} role="group" className="inline-flex flex-wrap gap-1 rounded-2xl border border-line bg-white/80 p-1 shadow-sm backdrop-blur-md">{values.map(v => <button key={v} type="button" aria-pressed={selected === v} onClick={() => set(v)} className={`min-h-11 rounded-xl px-3.5 text-sm font-extrabold ${selected === v ? 'bg-ink text-white' : 'text-muted hover:bg-paper'}`}>{v}</button>)}</div> }
export function Avatar({ fan, className = '' }) { return <span aria-hidden="true" className={`grid size-10 shrink-0 place-items-center overflow-hidden rounded-full text-sm font-extrabold ${fan.color || 'bg-paper text-ink'} ${className}`}>{fan.portrait ? <Photo src={`/cricket/player-${fan.portrait}.webp`} className="size-full object-cover object-top" fallback={fan.initials} /> : fan.initials || <UserRound size={18} />}</span> }
export function Empty({ children }) { return <p className="rounded-xl border border-dashed border-[#d6d1c5] p-6 text-sm text-muted">{children}</p> }

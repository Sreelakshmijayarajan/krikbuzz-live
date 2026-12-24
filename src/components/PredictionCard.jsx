import { Check, Zap } from 'lucide-react'
import { motion } from 'framer-motion'
import { Photo } from './UI'

export default function PredictionCard({ option, selected, disabled, onClick }) {
  return <motion.button type="button" aria-pressed={selected} disabled={disabled} onClick={onClick} animate={{ y: selected ? -4 : 0 }} className={`${option.style} group min-w-0 overflow-hidden rounded-2xl border-2 text-left shadow-sm transition-shadow hover:shadow-lg ${selected ? 'border-mustard ring-2 ring-mustard ring-offset-2 ring-offset-ink' : 'border-transparent'}`}>
    <div className="relative h-24 overflow-hidden bg-ink sm:h-28"><Photo src={`/cricket/${option.photo}.webp`} alt="" className="h-full w-full object-cover transition-transform group-hover:scale-105" /><span aria-hidden="true" className={`absolute right-2 bottom-2 grid size-8 place-items-center rounded-full ${selected ? 'bg-mustard text-ink' : 'border border-white/50 bg-ink/85 text-white'}`}>{selected ? <Check size={19} /> : <Zap size={15} />}</span></div>
    <div className="p-3 sm:p-4"><b className="block text-xl font-extrabold sm:text-2xl">{option.label}</b><span className="mt-1 block text-sm">{option.desc}</span></div>
  </motion.button>
}

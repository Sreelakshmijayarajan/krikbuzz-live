import { Link } from 'react-router'
import { Brand, wrap } from './UI'

export default function Footer() {
  return <footer className="mt-12 border-t border-line bg-white/70"><div className={`${wrap} flex flex-wrap items-center justify-between gap-5 py-8`}><div><Link to="/"><Brand /></Link><p className="mt-2 text-sm text-muted">Feel every ball. A cricket frontend demo.</p></div><div className="flex flex-wrap gap-x-5 text-sm font-bold"><Link className="flex min-h-11 items-center hover:text-brick" to="/live">Fixtures</Link><Link className="flex min-h-11 items-center hover:text-brick" to="/fan-chat">Community</Link><Link className="flex min-h-11 items-center hover:text-brick" to="/admin">Demo admin</Link></div></div></footer>
}

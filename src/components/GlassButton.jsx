import { Link } from 'react-router'

export const buttonClass = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-extrabold transition-colors disabled:cursor-not-allowed disabled:opacity-60'
export default function GlassButton({ to, children, className = '', tone = 'primary', ...props }) {
  const colors = { primary: 'border border-[#fff1b0]/65 bg-mustard text-ink hover:bg-[#ffdb69]', glass: 'border border-white/40 bg-[#102a43]/55 text-white backdrop-blur-md hover:bg-[#102a43]/85', light: 'border border-line bg-white/80 text-ink backdrop-blur-md hover:bg-paper', ink: 'bg-ink text-white hover:bg-[#204964]' }
  const styles = `${buttonClass} ${colors[tone]} ${className}`
  return to ? <Link to={to} className={styles} {...props}>{children}</Link> : <button type="button" className={styles} {...props}>{children}</button>
}

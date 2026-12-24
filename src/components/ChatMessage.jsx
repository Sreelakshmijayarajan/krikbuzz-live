import { Avatar } from './UI'

export default function ChatMessage({ message }) {
  return <li className={`flex min-w-0 gap-2.5 ${message.own ? 'flex-row-reverse' : ''}`}><Avatar fan={message} /><div className={`min-w-0 max-w-[85%] ${message.own ? 'text-right' : ''}`}><p className="mb-1 flex flex-wrap items-baseline gap-x-2 text-sm font-extrabold">{message.name}<time className="font-medium text-muted" dateTime={new Date(message.time).toISOString()}>{new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(message.time)}</time></p><p className={`rounded-2xl px-3.5 py-2.5 text-left text-sm leading-6 break-words ${message.own ? 'bg-cream' : 'bg-[#eaf3ed]'}`}>{message.text}</p></div></li>
}

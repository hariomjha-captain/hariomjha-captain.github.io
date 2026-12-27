import { useEffect, useId, useRef, type MouseEvent, type ReactNode } from 'react'
import { ArrowUpRight, Github, Instagram, Linkedin, LoaderCircle, Mail, RefreshCw, X } from 'lucide-react'
import type { ConnectionProps } from '../lib/types'

export function Monogram() {
  return <svg viewBox="0 0 63 41" className="monogram" fill="currentColor" aria-hidden="true">
    <path d="M2 3h6.6v14.2h16.2V3h6.6v35h-6.6V23.5H8.6V38H2Z" />
    <path d="M36 3h17v23.2C53 34 48.4 39 40.8 39a13.8 13.8 0 0 1-10.1-4.1l4.2-4.6c1.8 1.7 3.3 2.6 5.6 2.6 4 0 5.9-2.6 5.9-6.7V9.1H36Z" />
    <circle cx="59" cy="34.7" r="3.55" fill="var(--gold)" />
  </svg>
}

export function Loader() {
  return <div className="loader-page" role="status" aria-label="Loading portfolio"><Monogram /><div className="load-track" /></div>
}
export function Spinner() { return <LoaderCircle size={19} className="animate-spin" aria-label="Loading" /> }
export function ErrorScreen({ error, retry }: { error: string; retry: () => void }) {
  return <div className="loader-page"><Monogram /><p className="max-w-md px-5 text-center text-muted" role="alert">{error}</p><button className="pill secondary" onClick={retry}><RefreshCw size={17} /> Try again</button></div>
}

export function Status({ available }: { available: boolean }) {
  return <span className={'status' + (available ? '' : ' busy')}><i />{available ? 'Available for work' : 'Currently booked'}</span>
}
export function Magnetic({ children, className = '' }: { children: ReactNode; className?: string }) {
  function move(e: MouseEvent<HTMLSpanElement>) {
    if (!window.matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches) return
    const rect = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.transform = `translate(${(e.clientX - rect.left - rect.width / 2) * .062}px,${(e.clientY - rect.top - rect.height / 2) * .13}px)`
  }
  return <span className={'magnetic ' + className} onMouseMove={move} onMouseLeave={e => { e.currentTarget.style.transform = '' }}>{children}</span>
}

export function Socials({ profile, connect, withEmail = false }: ConnectionProps & { withEmail?: boolean }) {
  const link = (label: string, url: string, icon: ReactNode) => url
    ? <a aria-label={label} href={url} target={url.startsWith('mailto:') ? undefined : '_blank'} rel="noopener noreferrer">{icon}</a>
    : <button type="button" aria-label={label} onClick={() => connect(label)}>{icon}</button>
  return <div className="socials">
    {link('GitHub', profile.github_user ? `https://github.com/${profile.github_user}` : '', <Github />)}
    {link('LinkedIn', profile.linkedin_url, <Linkedin />)}
    {link('Instagram', profile.instagram_url, <Instagram />)}
    {withEmail && profile.email && link('Email', 'mailto:' + profile.email, <Mail />)}
  </div>
}

export function Title({ eyebrow, children, accent }: { eyebrow: string; children: ReactNode; accent: string }) {
  return <header className="section-title" data-reveal><div className="eyebrow">{eyebrow}</div><h2>{children} <em>{accent}</em></h2></header>
}

export function Modal({ label, children, onClose, wide = false }: { label: string; children: ReactNode; onClose: () => void; wide?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null)
  const id = useId()
  useEffect(() => {
    const el = ref.current!
    const old = document.documentElement.style.overflow
    el.showModal()
    document.documentElement.style.overflow = 'hidden'
    return () => { el.close(); document.documentElement.style.overflow = old }
  }, [])
  return <dialog ref={ref} className={'site-modal' + (wide ? ' modal-wide' : '')} aria-labelledby={id} onCancel={e => { e.preventDefault(); onClose() }} onClick={e => { if (e.target === ref.current) onClose() }}>
    <div className="modal-body"><span id={id} className="sr-only">{label}</span><button onClick={onClose} className="circle modal-close" aria-label="Close"><X size={20} /></button>{children}</div>
  </dialog>
}
export function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return <a href={href} className="text-link" target="_blank" rel="noopener noreferrer">{children} <ArrowUpRight size={17} /></a>
}

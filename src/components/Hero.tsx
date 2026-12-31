import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, ArrowUpRight, CodeXml, Download, MapPin, Menu, X } from 'lucide-react'
import { Magnetic, Monogram, Socials, Spinner, Status } from './Common'
import type { ConnectionProps, Profile } from '../lib/types'

function NavLinks({ active, close }: { active: string; close: () => void }) {
  const link = (name: string) => <a href={'#' + name.toLowerCase()} aria-label={name} onClick={close} aria-current={active === name.toLowerCase() ? 'location' : undefined}>{name}</a>
  return <>{link('Home')}{link('About')}{link('Skills')}{link('Services')}{link('Experience')}{link('Contact')}</>
}
export function Navigation({ active, profile }: { active: string; profile: Profile }) {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)
  useEffect(() => {
    const key = (event: KeyboardEvent) => { if (event.key === 'Escape') close() }
    const resize = () => { if (window.innerWidth >= 906) close() }
    document.addEventListener('keydown', key)
    window.addEventListener('resize', resize)
    return () => { document.removeEventListener('keydown', key); window.removeEventListener('resize', resize) }
  }, [])
  return <>
    <AnimatePresence>{open && <motion.div className="menu-shade" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close} />}</AnimatePresence>
    <div className="nav-frame">
      <header className="nav-bar">
        <a href="#home" aria-label="HJ — Back home" className="logo" onClick={close}><Monogram /></a>
        <nav className="desktop-links" aria-label="Main navigation"><NavLinks active={active} close={close} /></nav>
        <div className="nav-actions">
          <Status available={profile.available} />
          <Magnetic><a href="#contact" className="pill gold nav-cta" onClick={close}>Let’s Talk <ArrowUpRight /></a></Magnetic>
          <button type="button" className="mobile-trigger" aria-controls="mobile-nav" aria-label={open ? 'Close navigation' : 'Open navigation'} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
        </div>
      </header>
      <AnimatePresence>{open && <motion.nav id="mobile-nav" aria-label="Mobile navigation" initial={{ opacity: 0, scale: .98, y: -12 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: .25 }}>
        <NavLinks active={active} close={close} /><Status available={profile.available} />
      </motion.nav>}</AnimatePresence>
    </div>
  </>
}

function Orbit() {
  return <svg className="orbit" aria-hidden="true" viewBox="0 0 800 800" fill="none">
    <defs>
      <linearGradient id="orbit-edge" x1="50" x2="720" y1="500" y2="200" gradientUnits="userSpaceOnUse"><stop stopColor="#b9cbc9" stopOpacity=".06"/><stop offset=".5" stopColor="#d4e0de" stopOpacity=".24"/><stop offset="1" stopColor="#9ab0ad" stopOpacity=".08"/></linearGradient>
    </defs>
    <circle cx="400" cy="402" r="320" stroke="url(#orbit-edge)" strokeWidth=".8" />
    <circle cx="400" cy="402" r="352" stroke="#c8d6d4" strokeOpacity=".08" strokeWidth=".75" />
  </svg>
}

function Portrait({ profile }: { profile: Profile }) {
  const root = useRef<HTMLDivElement>(null)
  return <div className="hero-visual" ref={root}>
    <div className="atmosphere" aria-hidden="true" />
    <Orbit />
    <div className="photo-parallax">{profile.portrait_url ? <img src={profile.portrait_url} className={'portrait' + (profile.portrait_url.startsWith('https:') || profile.portrait_url.startsWith('/images/') ? ' custom-photo' : '')} alt={profile.name} width="1254" height="1254" fetchPriority="high" /> : null}</div>
    <div className="signature" aria-hidden="true">{profile.name}<svg viewBox="0 0 250 32" fill="none"><path d="M5 24Q115 -5 237 13Q211 13 163 23Q189 15 211 12Q128 6 5 24Z" fill="currentColor"/></svg></div>
  </div>
}

function RotatingRole({ list }: { list: string }) {
  const roles = list.split(',').map(t => t.trim()).filter(Boolean)
  const [index, setIndex] = useState(0)
  const reduced = useReducedMotion()
  useEffect(() => {
    if (reduced || roles.length < 2) return
    const timer = setInterval(() => { if (!document.hidden && window.scrollY < window.innerHeight) setIndex(n => (n + 1) % roles.length) }, 4400)
    return () => clearInterval(timer)
  }, [roles.length, reduced])
  return <div className="role-line"><CodeXml aria-hidden="true" strokeWidth={1.8} />
    <span className="sr-only">{list}</span>
    <span className="role-wrap" aria-hidden="true"><AnimatePresence initial={false} mode="popLayout">
      <motion.span key={roles[index]} initial={{ y: 18, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -18, opacity: 0 }} transition={{ duration: .38 }}>{roles[index]}<b /></motion.span>
    </AnimatePresence></span>
  </div>
}

function ResumeLink({ profile }: { profile: Profile }) {
  const [pending, setPending] = useState(false)
  const [failed, setFailed] = useState(false)
  const filename = `${profile.name} - Resume.pdf`
  async function download(e: MouseEvent<HTMLAnchorElement>) {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    if (pending) return
    setPending(true); setFailed(false)
    try {
      const response = await fetch(profile.resume_url, { signal: AbortSignal.timeout(18000) })
      if (!response.ok) throw new Error('Unavailable')
      const file = await response.blob()
      if (!(await file.slice(0, 5).text()).startsWith('%PDF-')) throw new Error('Invalid PDF')
      const href = URL.createObjectURL(file)
      const link = Object.assign(document.createElement('a'), { href, download: filename })
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.setTimeout(() => URL.revokeObjectURL(href), 30000)
    } catch { setFailed(true) }
    finally { setPending(false) }
  }
  return <div className="relative"><Magnetic>
    <a className="pill secondary" href={profile.resume_url} target="_blank" rel="noreferrer" download={filename} onClick={download} aria-busy={pending}>{pending ? <Spinner /> : <Download size={18} />}Download Resume</a>
  </Magnetic>
  {failed && <p role="alert" className="resume-error">Download unavailable. <a href={profile.resume_url} target="_blank" rel="noreferrer">Open file</a></p>}
  </div>
}

export function Hero({ profile, connect }: ConnectionProps) {
  return <section className="hero" id="home" data-nav="home">
    <div className="shell hero-shell"><div className="hero-copy">
      <div className="eyebrow greeting">Hello, I’m {profile.name}</div>
      <h1><span>{profile.headline_one}</span>{' '}<span>{profile.headline_two}</span>{' '}<em>{profile.headline_accent}</em></h1>
      <RotatingRole list={profile.role_list} />
      <p className="hero-intro">{profile.intro}</p>
      <div className="hero-actions">
        <Magnetic><a href="#ecosystem" className="pill gold">Explore AEVROX <ArrowRight size={19} /></a></Magnetic>
        {profile.resume_url && <ResumeLink profile={profile} />}
      </div>
      <div className="hero-meta"><Socials profile={profile} connect={connect} /><i /><div className="place"><MapPin strokeWidth={1.7} />{profile.location}</div></div>
    </div>
    <Portrait profile={profile} />
    </div>
    <a href="#about" className="scroll-cue"><span className="mouse"><i /></span>Scroll down</a>
  </section>
}

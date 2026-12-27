import { useEffect, useRef, useState } from 'react'
import { ArrowUp, ArrowUpRight } from 'lucide-react'
import { MotionConfig } from 'framer-motion'
import { ErrorScreen, Loader, Modal, Monogram } from './Common'
import { Hero, Navigation } from './Hero'
import { About, Journey } from './Story'
import Skills from './Skills'
import { Services } from './Work'
import AevroxEcosystem from './AevroxEcosystem'
import GitHub from './GitHub'
import Contact, { type Composer } from './Contact'
import { usePortfolio } from '../lib/api'
import { IS_STATIC } from '../lib/staticPortfolio'
import type { PortfolioData } from '../lib/types'

function Site({ data }: { data: PortfolioData }) {
  const [active, setActive] = useState('home')
  const [scrolled, setScrolled] = useState(false)
  const [network, setNetwork] = useState('')
  const composer = useRef<Composer>(null)
  const progress = useRef<HTMLDivElement>(null)
  const { profile } = data
  const discuss = (subject: string) => {
    composer.current?.start(subject)
    setNetwork('')
    requestAnimationFrame(() => { window.location.hash = 'contact'; document.getElementById('contact')?.scrollIntoView() })
  }
  useEffect(() => {
    document.title = `${profile.name} — ${profile.role_list.split(',')[0]} & Creative Developer`
    const sections = document.querySelectorAll<HTMLElement>('[data-nav]')
    const handleScroll = () => {
      const y = window.scrollY
      const max = document.documentElement.scrollHeight - window.innerHeight
      let current = 'home'
      sections.forEach(section => { if (section.getBoundingClientRect().top <= window.innerHeight * .37) current = section.dataset.nav || current })
      setActive(y >= max - 8 ? 'contact' : current)
      setScrolled(y > window.innerHeight * .8)
      if (progress.current) progress.current.style.transform = `scaleX(${Math.max(0, y / (max || 1))})`
    }
    const initialSection = document.getElementById(location.hash.substring(1))
    if (initialSection) requestAnimationFrame(() => initialSection.scrollIntoView({ behavior: 'instant' }))
    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    window.addEventListener('resize', handleScroll)
    let disposed = false
    let cleanup: (() => void) | undefined
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      void Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([{ gsap }, { ScrollTrigger }]) => {
        if (disposed) return
        gsap.registerPlugin(ScrollTrigger)
        const ctx = gsap.context(() => {
          document.querySelectorAll<HTMLElement>('[data-reveal]').forEach(el => {
            if (el.getBoundingClientRect().top < innerHeight) return
            gsap.from(el, { duration: .72, opacity: 0, y: 28, ease: 'power3.out', clearProps: 'opacity,transform', scrollTrigger: { trigger: el, start: 'top 92%', once: true } })
          })
          document.querySelectorAll<HTMLElement>('main > section:not(.hero)').forEach(sec => {
            gsap.fromTo(sec, { '--rule-scale': 0 }, { '--rule-scale': 1, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: sec, start: 'top 88%', once: true } })
          })
          gsap.fromTo('.timeline-progress', { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.timeline', start: 'top 80%', end: 'bottom 45%', scrub: .4 } })
        })
        // Filters, timeline panels and late GitHub responses change section heights.
        let refresh: number | undefined
        const resize = new ResizeObserver(() => {
          window.clearTimeout(refresh)
          refresh = window.setTimeout(() => { ScrollTrigger.refresh(); handleScroll() }, 120)
        })
        resize.observe(document.querySelector('main')!)
        cleanup = () => { resize.disconnect(); window.clearTimeout(refresh); ctx.revert() }
      }).catch(() => {})
    }
    return () => { window.removeEventListener('scroll', handleScroll); window.removeEventListener('resize', handleScroll); disposed = true; cleanup?.() }
  }, [profile])
  return <MotionConfig reducedMotion="user"><div className="public-site editorial-theme">
    <div className="grain-overlay" aria-hidden="true" />
    <div className="read-progress" ref={progress} />
    <Navigation active={active} profile={profile} />
    <main>
      <Hero profile={profile} connect={setNetwork} />
      <About data={data} />
      <Skills skills={data.skills} />
      <Journey items={data.journey} />
      <Services services={data.services} discuss={discuss} />
      <AevroxEcosystem brands={data.brands || []} />
      <GitHub username={profile.github_user} />
      <Contact profile={profile} connect={setNetwork} ref={composer} />
    </main>
    <footer className="glass-footer"><div className="shell footer-inner"><a href="#home" className="logo" aria-label="Back home"><Monogram /></a><p>© {new Date().getFullYear()} {profile.name}</p>{!IS_STATIC && <a href="/admin" className="studio-link">Admin <ArrowUpRight size={14}/></a>}</div></footer>
    {scrolled && <a className="circle to-top" href="#home" aria-label="Back to top"><ArrowUp size={19} /></a>}
    {network && <Modal label={'Connect on ' + network} onClose={() => setNetwork('')}><div className="modal-content detail">
      <div className="eyebrow">Connect</div><h2>{network}</h2><p>My {network} profile isn’t linked yet. You can reach me directly through my portfolio inbox.</p><button className="pill gold" onClick={() => discuss(`Connecting on ${network}`)}>Send a message <ArrowUpRight size={18} /></button>
    </div></Modal>}
  </div></MotionConfig>
}
export default function Portfolio() {
  const { data, loading, error, refresh } = usePortfolio()
  if (loading) return <Loader />
  if (!data) return <ErrorScreen error={error} retry={refresh} />
  return <Site data={data} />
}

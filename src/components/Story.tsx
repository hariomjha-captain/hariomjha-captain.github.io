import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowDownRight, Minus, Plus } from 'lucide-react'
import { Title } from './Common'
import type { Milestone, PortfolioData } from '../lib/types'

export function About({ data }: { data: PortfolioData }) {
  const { profile, skills, projects } = data
  const [focus, setFocus] = useState<'objective' | 'philosophy'>('objective')
  const conceptsOnly = projects.length > 0 && projects.every(p => p.concept)
  const stat = (count: number | null, name: string) => count === null ? null : <div className="stat"><strong>{count.toLocaleString()}</strong><span>{name}</span></div>
  return <section id="about" className="section secondary-section" data-nav="about">
    <div className="shell about-layout">
      <figure className="about-photo" data-reveal>
        {profile.portrait_url ? <img src={profile.portrait_url} alt={`Portrait of ${profile.name}`} width="1024" height="1024" loading="lazy" /> : null}
      </figure>
      <div><Title eyebrow="About me" accent="Code.">Beyond The</Title>
        <p className="about-bio" data-reveal>{profile.bio}</p>
        <div data-reveal>
          <div className="about-switch"><button type="button" aria-pressed={focus === 'objective'} onClick={() => setFocus('objective')}>My objectives</button><button type="button" aria-pressed={focus === 'philosophy'} onClick={() => setFocus('philosophy')}>Philosophy</button><a href="#experience">My journey <ArrowDownRight size={16}/></a></div>
          <motion.p className="about-note" key={focus} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>{profile[focus]}</motion.p>
        </div>
        <div className="statline" data-reveal>
          {stat(profile.projects_count ?? projects.length, conceptsOnly && profile.projects_count === null ? 'Project concepts' : 'Projects')}
          {stat(profile.tech_count ?? skills.length, 'Technologies')}
          {stat(profile.years_count, 'Years of experience')}
          {stat(profile.contributions_count, 'GitHub contributions')}
        </div>
      </div>
    </div>
  </section>
}

export function Journey({ items }: { items: Milestone[] }) {
  const [expanded, setExpanded] = useState<number | undefined>(items[0]?.id)
  return <section className="section secondary-section" id="experience" data-nav="experience"><div className="shell journey-layout">
    <Title eyebrow="Experience & learning" accent="Journey.">My</Title>
    <div className="timeline" data-reveal>
      <div className="timeline-progress" aria-hidden="true" />
      {items.length ? items.map(item => {
        const open = expanded === item.id
        return <article key={item.id} className={'moment' + (open ? ' expanded' : '')}>
          <button aria-expanded={open} onClick={() => setExpanded(open ? undefined : item.id)}>
            <span className="moment-date">{item.period} <span>/</span> {item.kind}</span>
            <span className="moment-title">{item.title}</span>
            {item.organisation && <span className="moment-org">{item.organisation}</span>}
            <i className="circle">{open ? <Minus /> : <Plus />}</i>
          </button>
          <AnimatePresence initial={false}>{open && <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden"><p>{item.description}</p></motion.div>}</AnimatePresence>
        </article>
      }) : <p className="empty-note">No milestones published yet.</p>}
    </div>
  </div></section>
}

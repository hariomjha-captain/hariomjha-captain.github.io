import { useState, type MouseEvent } from 'react'
import { ArrowRight, ArrowUpRight, Box, Github, Layers3, Monitor, PenTool, Server, Sparkles } from 'lucide-react'
import { ExternalLink, Modal, Title } from './Common'
import type { Discuss, Project, Service } from '../lib/types'

function Stack({ stack }: { stack: string }) {
  return <div className="stack">{stack.split(',').filter(s => s.trim()).map((s, i) => <span key={i}>{s.trim()}</span>)}</div>
}
function ProjectLinks({ project }: { project: Project }) {
  return <>{project.demo_url && <ExternalLink href={project.demo_url}>Live demo</ExternalLink>}{project.github_url && <ExternalLink href={project.github_url}><Github size={16} /> GitHub</ExternalLink>}</>
}
function CaseStudy({ project, close, discuss }: { project: Project; close: () => void; discuss: Discuss }) {
  return <Modal label={project.title} onClose={close} wide>
    {project.image_url ? <img className="study-cover" src={project.image_url} alt={`${project.title} cover`} /> : null}
    <div className="modal-content detail">
      <div className="eyebrow">{project.concept ? 'Concept study' : 'Case study'} · {project.category}</div>
      <h2>{project.title}</h2><p className="lead">{project.description}</p>
      {project.concept && <div className="notice">This is a concept, not a released product. The design and technical approach are proposals.</div>}
      <h3>The brief</h3><p>{project.brief}</p><h3>{project.concept ? 'Proposed approach' : 'The approach'}</h3><p>{project.approach}</p>
      {project.stack && <><h3>{project.concept ? 'Proposed stack' : 'Technology stack'}</h3><Stack stack={project.stack} /></>}
      {project.demo_url || project.github_url ? <div className="project-links"><ProjectLinks project={project} /></div> : <small>No public demo or repository is linked.</small>}
      <button className="pill gold" onClick={() => { close(); discuss(`An idea inspired by ${project.title}`) }}>Discuss a similar project <ArrowUpRight size={18} /></button>
    </div>
  </Modal>
}
export function Work({ projects, discuss }: { projects: Project[]; discuss: Discuss }) {
  const [study, setStudy] = useState<Project | null>(null)
  function tilt(e: MouseEvent<HTMLButtonElement>) {
    if (!window.matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches) return
    const { width, height, left, top } = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.transform = `perspective(1050px) rotateX(${((e.clientY - top) / height - .5) * -6}deg) rotateY(${((e.clientX - left) / width - .5) * 6}deg)`
  }
  return <section id="projects" className="section works" data-nav="projects"><div className="shell">
    <Title eyebrow="Project showcase" accent="Works.">Selected</Title>
    <div className="work-grid">{projects.map(project => <article data-reveal key={project.id} className="project-card">
      <button className="project-visual" aria-label={'Open ' + project.title + ' case study'} onClick={() => setStudy(project)} onMouseMove={tilt} onMouseLeave={e => { e.currentTarget.style.transform = '' }}>
        {project.image_url ? <img src={project.image_url} loading="lazy" width="810" height="510" alt={project.title + (project.concept ? ' concept artwork' : ' preview')} /> : null}
        {project.concept && <span className="concept-label">Concept</span>}
        <span className="circle open-study"><ArrowUpRight /></span>
      </button>
      <div className="project-info">
        <span className="metadata">{project.category}</span><h3>{project.title}</h3><p>{project.description}</p>
        {project.stack && <div aria-label={project.concept ? 'Proposed technologies' : 'Technologies'}><Stack stack={project.stack} /></div>}
        <div className="project-links"><button onClick={() => setStudy(project)} className="text-link">View case study <ArrowRight size={17} /></button><ProjectLinks project={project} /></div>
      </div>
    </article>)}</div>
    {!projects.length && <p className="empty-note">No projects published yet.</p>}
    {study && <CaseStudy project={study} close={() => setStudy(null)} discuss={discuss} />}
  </div></section>
}
const symbols: Record<string, typeof Box> = { layers: Layers3, monitor: Monitor, server: Server, sparkles: Sparkles, box: Box, pen: PenTool }
export function Services({ services, discuss }: { services: Service[]; discuss: Discuss }) {
  const [service, setService] = useState<Service | null>(null)
  if (!services.length) return null
  return <section id="services" className="section" data-nav="services"><div className="shell">
    <Title eyebrow="Services · For Clients" accent="Build.">What I Can</Title>
    <p className="aevrox-description" style={{ maxWidth: '640px', marginTop: '-16px', marginBottom: '36px' }} data-reveal>
      Available for freelance and custom projects — explore what I can build for you and click any service to discuss your idea.
    </p>
    <div className="service-grid">{services.map(item => {
      const Symbol = symbols[item.icon] || Box
      return <article key={item.id} className="service-card" data-reveal><Symbol className="service-icon" strokeWidth={1.45}/><h3>{item.title}</h3><p>{item.description}</p><button className="text-link" onClick={() => setService(item)}>View details <ArrowUpRight size={17} /></button></article>
    })}</div>
    {service && <Modal label={service.title} onClose={() => setService(null)}><div className="modal-content detail"><div className="eyebrow">Services · Client Enquiry</div><h2>{service.title}</h2><p className="lead">{service.description}</p><p>{service.detail}</p><button className="pill gold" onClick={() => { setService(null); discuss(`Project enquiry: ${service.title}`) }}>Start a project <ArrowUpRight size={18} /></button></div></Modal>}
  </div></section>
}

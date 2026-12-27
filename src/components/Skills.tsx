import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Atom, Braces, Cuboid, Globe2, Layers3, Wind } from 'lucide-react'
import { SiHtml5, SiJavascript, SiTypescript, SiReact, SiNextdotjs, SiTailwindcss, SiNodedotjs, SiExpress, SiPython, SiMongodb, SiPostgresql, SiMysql, SiPrisma, SiThreedotjs, SiFramer, SiGit, SiGithub, SiFigma, SiDocker, SiPostman } from 'react-icons/si'
import { VscVscode } from 'react-icons/vsc'
import { FaCss3Alt } from 'react-icons/fa'
import type { ComponentType } from 'react'
import type { Skill } from '../lib/types'
import { Title } from './Common'

const brandIcons: Record<string, ComponentType<{ className?: string }>> = {
  html5: SiHtml5, css3: FaCss3Alt, javascript: SiJavascript, typescript: SiTypescript, reactjs: SiReact, nextjs: SiNextdotjs, tailwindcss: SiTailwindcss,
  nodejs: SiNodedotjs, expressjs: SiExpress, python: SiPython, restapis: Globe2, mongodb: SiMongodb, postgresql: SiPostgresql, mysql: SiMysql, prisma: SiPrisma,
  gsap: Wind, threejs: SiThreedotjs, reactthreefiber: Atom, framermotion: SiFramer, git: SiGit, github: SiGithub, vscode: VscVscode, figma: SiFigma, docker: SiDocker, postman: SiPostman, webgl: Cuboid, design: Layers3
}
export default function Skills({ skills }: { skills: Skill[] }) {
  const [selected, select] = useState('')
  const categories = Array.from(new Set(skills.map(item => item.category)))
  const visible = selected ? skills.filter(item => item.category === selected) : skills
  return <section id="skills" className="section" data-nav="skills"><div className="shell">
    <Title eyebrow="Skills & tools" accent="Arsenal.">My Technical</Title>
    <div className="filters" data-reveal role="group" aria-label="Filter skills"><button aria-pressed={!selected} onClick={() => select('')}>All</button>{categories.map(cat => <button key={cat} aria-pressed={selected === cat} onClick={() => select(cat)}>{cat}</button>)}</div>
    <motion.div layout className="skill-grid" data-reveal>
      <AnimatePresence mode="popLayout" initial={false}>
        {visible.map(skill => {
          const Icon = brandIcons[skill.name.toLowerCase().replace(/[^a-z0-9]/g, '')] || Braces
          return <motion.article key={skill.id} layout className="skill-card" initial={{ opacity: 0, scale: .9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: .88 }} transition={{ duration: .25 }}>
            <Icon className="skill-icon" aria-hidden="true" /><div>{skill.name}{skill.level && <small>{skill.level}</small>}</div>
          </motion.article>
        })}
      </AnimatePresence>
    </motion.div>
    {!skills.length && <p className="empty-note">No technologies published yet.</p>}
  </div></section>
}

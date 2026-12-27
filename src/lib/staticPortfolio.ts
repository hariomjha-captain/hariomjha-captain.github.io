import type { PortfolioData } from './types'

export const IS_STATIC = import.meta.env.VITE_USE_API !== 'true'

export function assetUrl(path: string): string {
  if (!path) return ''
  if (/^https?:\/\//i.test(path) || path.startsWith('data:')) return path
  return `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}`
}

export const staticPortfolio: PortfolioData = {
  profile: {
    id: 1,
    name: 'Hariom Jha',
    location: 'India',
    available: true,
    tagline: 'Digital craftsmanship & full-stack engineering',
    headline_one: 'HARIOM',
    headline_two: 'JHA',
    headline_accent: 'Developer × Creator × Founder',
    intro: 'Designing and building calm, high-craft digital products and independent brand ventures from India.',
    role_list: 'Developer × Creator × Founder, Full-Stack Engineer, Digital Architect',
    bio: 'I design and build responsive web applications with clean architecture, thoughtful motion, and dependable backend APIs.',
    objective: 'Partnering with ambitious teams to turn complex ideas into fast, accessible digital products.',
    philosophy: 'Clarity over clutter. Every interaction should feel intentional, responsive, and built to last.',
    portrait_url: assetUrl('images/hariom-portrait.jpg'),
    resume_url: '',
    email: 'ojhahariom1432@gmail.com',
    github_user: 'hariomjha-captain',
    instagram_url: 'https://www.instagram.com/hariom__jha_?dmpr=bDZ5MnIzcm5wN2Rr',
    linkedin_url: 'https://www.linkedin.com/in/hariom-jha-1captain/',
    projects_count: 12,
    tech_count: 18,
    years_count: 3,
    contributions_count: null,
  },
  projects: [],
  skills: [
    { id: 1, sort_order: 1, name: 'React', category: 'Frontend', level: 'Advanced' },
    { id: 2, sort_order: 2, name: 'TypeScript', category: 'Frontend', level: 'Advanced' },
    { id: 3, sort_order: 3, name: 'Tailwind CSS', category: 'Frontend', level: 'Advanced' },
    { id: 4, sort_order: 4, name: 'Node.js', category: 'Backend', level: 'Proficient' },
    { id: 5, sort_order: 5, name: 'PostgreSQL / Supabase', category: 'Backend', level: 'Proficient' },
    { id: 6, sort_order: 6, name: 'REST APIs', category: 'Backend', level: 'Advanced' },
    { id: 7, sort_order: 7, name: 'Framer Motion & GSAP', category: 'Motion & UI', level: 'Proficient' },
    { id: 8, sort_order: 8, name: 'Git & Vercel', category: 'Tools', level: 'Proficient' },
  ],
  journey: [
    {
      id: 1,
      sort_order: 1,
      title: 'Full-Stack Web Development',
      kind: 'Learning',
      period: 'Present',
      organisation: 'Independent',
      description: 'Building end-to-end web applications with React, TypeScript, serverless functions, and PostgreSQL.',
    },
    {
      id: 2,
      sort_order: 2,
      title: 'Interactive UI & Motion',
      kind: 'Objective',
      period: 'Ongoing',
      organisation: 'Creative Engineering',
      description: 'Refining performance, accessibility, and tactile micro-interactions across desktop and mobile.',
    },
  ],
  services: [
    {
      id: 1,
      sort_order: 1,
      title: 'Frontend Architecture',
      description: 'Responsive, accessible React and TypeScript interfaces engineered for speed and clarity.',
      detail: 'Component systems, state management, responsive layouts, and Core Web Vitals optimization.',
      icon: 'code',
    },
    {
      id: 2,
      sort_order: 2,
      title: 'Full-Stack Applications',
      description: 'End-to-end web apps combining polished interfaces with reliable APIs and databases.',
      detail: 'REST endpoints, authentication, database schema design, and cloud deployment.',
      icon: 'layers',
    },
    {
      id: 3,
      sort_order: 3,
      title: 'Motion & Polish',
      description: 'Purposeful animation and visual refinement that elevate product usability.',
      detail: 'Scroll choreography, transitions, micro-interactions, and reduced-motion accessibility.',
      icon: 'sparkles',
    },
  ],
  brands: [
    {
      id: 1,
      sort_order: 1,
      name: 'AEVROX HORROR',
      category: 'Horror & Entertainment',
      description: 'Horror stories, paranormal mysteries, scary facts, and cinematic storytelling.',
      theme: 'Black + Blood Red',
      logo_url: assetUrl('images/aevrox-horror.jpg'),
      status: 'active',
      facebook_url: '',
      instagram_url: 'https://www.instagram.com/captain__sijin_?lqvp=aGw1cnV4aWhkdTNs',
      youtube_url: '',
      website_url: '',
    },
    {
      id: 2,
      sort_order: 2,
      name: 'AEVROX CLOTHING',
      category: 'Fashion & Lifestyle',
      description: "Men's fashion, trending outfits, styling inspiration, and clothing collections.",
      theme: 'Black + Silver + White',
      logo_url: assetUrl('images/aevrox-clothing.jpg'),
      status: 'active',
      facebook_url: '',
      instagram_url: 'https://www.instagram.com/captain_sijin__?hvrq=ejR6Y2t5Zm5ibmxp',
      youtube_url: '',
      website_url: '',
    },
  ],
}

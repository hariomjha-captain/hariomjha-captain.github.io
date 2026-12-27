import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

// https://vite.dev/config/
export default defineConfig(async ({ mode }) => {
  const plugins = [react(), tailwindcss()];
  try {
    // @ts-expect-error The optional preview tagging plugin has no declarations.
    const m = await import('./.vite-source-tags.js');
    plugins.push(m.sourceTags());
  } catch { /* No preview tagging in standalone builds. */ }

  const env = loadEnv(mode, process.cwd(), ['VITE_', 'NEXT_PUBLIC_']);
  const processEnvDefines: Record<string, string> = {};
  for (const [key, value] of Object.entries(env)) {
    processEnvDefines[`process.env.${key}`] = JSON.stringify(value);
  }

  return {
    base: './',
    plugins: [...plugins, {
      name: 'local-api-preview',
      apply: 'serve',
      configureServer(server) {
        const hasSupabase = Boolean(
          (env.NEXT_PUBLIC_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL) &&
          process.env.SUPABASE_SERVICE_ROLE_KEY
        )
        if (hasSupabase) return

        const previewSvg = (svg: string) => `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
        const previewCard = (title: string, label: string, accent: string) => previewSvg(
          `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 810 510">
            <defs>
              <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#161411"/>
                <stop offset="100%" stop-color="#0c0c0e"/>
              </linearGradient>
              <radialGradient id="glow" cx="76%" cy="24%" r="58%">
                <stop offset="0%" stop-color="${accent}" stop-opacity="0.36"/>
                <stop offset="100%" stop-color="${accent}" stop-opacity="0"/>
              </radialGradient>
            </defs>
            <rect width="810" height="510" fill="url(#bg)"/>
            <rect width="810" height="510" fill="url(#glow)"/>
            <rect x="44" y="44" width="722" height="422" rx="18" fill="none" stroke="#c6a76a" stroke-opacity="0.2"/>
            <rect x="74" y="78" width="220" height="10" rx="5" fill="#c6a76a" fill-opacity="0.35"/>
            <rect x="74" y="102" width="140" height="6" rx="3" fill="#ffffff" fill-opacity="0.14"/>
            <circle cx="660" cy="145" r="76" fill="none" stroke="#c6a76a" stroke-opacity="0.24" stroke-dasharray="4 10"/>
            <circle cx="660" cy="145" r="42" fill="#c6a76a" fill-opacity="0.12"/>
            <text x="74" y="348" font-family="system-ui, sans-serif" font-size="16" letter-spacing="4" fill="#c6a76a">${label.toUpperCase()}</text>
            <text x="74" y="400" font-family="Georgia, serif" font-size="42" fill="#f3eee4">${title}</text>
          </svg>`
        )

        const previewMessages = new Set<string>()
        const previewPortfolio = {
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
            portrait_url: '/images/hariom-portrait.jpg',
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
          projects: [
            {
              id: 1,
              sort_order: 1,
              title: 'Studio Portfolio CMS',
              category: 'Full-Stack',
              description: 'A React, TypeScript, and Supabase powered portfolio with a private admin studio for managing projects, skills, and inquiries.',
              image_url: previewCard('Studio Portfolio CMS', 'Full-Stack', '#c6a76a'),
              stack: 'React, TypeScript, Tailwind CSS, Supabase',
              concept: true,
              demo_url: '',
              github_url: '',
              brief: 'Create a fast, editorial-style developer portfolio backed by a secure, editable CMS.',
              approach: 'Paired Vite and React with serverless API routes, row-level security, and subtle scroll choreography.',
            },
            {
              id: 2,
              sort_order: 2,
              title: 'Realtime Workflow Board',
              category: 'Web App',
              description: 'A keyboard-friendly task workspace with optimistic updates, filtering, and collaborative status tracking.',
              image_url: previewCard('Realtime Workflow Board', 'Web App', '#9fb6c8'),
              stack: 'React, Node.js, PostgreSQL, Framer Motion',
              concept: true,
              demo_url: '',
              github_url: '',
              brief: 'Streamline sprint planning without sluggish UI reloads or bloated menus.',
              approach: 'Designed modular state transitions, clear typographic hierarchy, and accessible drag-and-keyboard controls.',
            },
            {
              id: 3,
              sort_order: 3,
              title: 'Design System Kit',
              category: 'UI Engineering',
              description: 'A reusable library of responsive layout primitives, motion tokens, and accessible form components.',
              image_url: previewCard('Design System Kit', 'UI Engineering', '#c99b7a'),
              stack: 'TypeScript, Tailwind CSS, CSS Variables',
              concept: true,
              demo_url: '',
              github_url: '',
              brief: 'Keep typography, spacing, and contrast consistent across multiple web products.',
              approach: 'Centralized color and motion tokens with strict contrast ratios and reduced-motion support.',
            },
          ],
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
              name: 'AEVROX AI',
              category: 'Artificial Intelligence',
              description: 'Turn any YouTube video, playlist, or PDF into structured courses with editable notes, explanation-first quizzes, spaced-repetition flashcards, and an AI Tutor.',
              theme: 'Sage Teal + Cyan',
              logo_url: '/images/aevrox-logo.jpg',
              status: 'active',
              facebook_url: '',
              instagram_url: '',
              youtube_url: '',
              website_url: 'https://learnova-ai-eosin.vercel.app/',
            },
            {
              id: 2,
              sort_order: 2,
              name: 'AEVROX HORROR',
              category: 'Horror & Entertainment',
              description: 'Horror stories, paranormal mysteries, scary facts, and cinematic storytelling.',
              theme: 'Black + Blood Red',
              logo_url: '/images/aevrox-horror.jpg',
              status: 'active',
              facebook_url: '',
              instagram_url: 'https://www.instagram.com/captain__sijin_?lqvp=aGw1cnV4aWhkdTNs',
              youtube_url: '',
              website_url: '',
            },
            {
              id: 3,
              sort_order: 3,
              name: 'AEVROX CLOTHING',
              category: 'Fashion & Lifestyle',
              description: "Men's fashion, trending outfits, styling inspiration, and clothing collections.",
              theme: 'Black + Silver + White',
              logo_url: '/images/aevrox-clothing.jpg',
              status: 'active',
              facebook_url: '',
              instagram_url: 'https://www.instagram.com/captain_sijin__?hvrq=ejR6Y2t5Zm5ibmxp',
              youtube_url: '',
              website_url: '',
            },
          ],
        }

        server.middlewares.use((req, res, next) => {
          const url = new URL(req.url || '/', 'http://localhost')
          if (!url.pathname.startsWith('/api/')) return next()

          res.setHeader('Content-Type', 'application/json')
          if (url.pathname === '/api/portfolio' && req.method === 'GET') {
            res.statusCode = 200
            res.end(JSON.stringify(previewPortfolio))
            return
          }
          if (url.pathname === '/api/github' && req.method === 'GET') {
            const login = previewPortfolio.profile.github_user
            if (!login) {
              res.statusCode = 200
              res.end(JSON.stringify({ configured: false }))
              return
            }
            const ghHeaders = { Accept: 'application/vnd.github+json', 'User-Agent': 'HJ-Public-Portfolio' }
            Promise.all([
              fetch(`https://api.github.com/users/${login}`, { headers: ghHeaders, signal: AbortSignal.timeout(6500) }).then(r => r.ok ? r.json() as Promise<{ login: string; bio: string | null; avatar_url: string; html_url: string; public_repos: number }> : Promise.reject(r.status)),
              fetch(`https://api.github.com/users/${login}/repos?sort=updated&per_page=6&type=owner`, { headers: ghHeaders, signal: AbortSignal.timeout(6500) }).then(r => r.ok ? r.json() : []),
              fetch(`https://api.github.com/users/${login}/events/public?per_page=100`, { headers: ghHeaders, signal: AbortSignal.timeout(6500) }).then(r => r.ok ? r.json() : null).catch(() => null),
            ]).then(([user, repos, events]) => {
              const activity: Record<string, number> | null = Array.isArray(events) ? {} : null
              if (activity && Array.isArray(events)) {
                for (const ev of events) {
                  const date = ev.created_at?.slice(0, 10)
                  if (date) activity[date] = (activity[date] || 0) + 1
                }
              }
              res.statusCode = 200
              res.end(JSON.stringify({
                configured: true,
                login: user.login,
                bio: user.bio,
                avatar: user.avatar_url,
                url: user.html_url,
                publicRepos: user.public_repos,
                activity,
                asOf: Date.now(),
                repos: Array.isArray(repos) ? repos.map((r: { id: number; name: string; html_url: string; description: string | null; language: string | null; stargazers_count: number }) => ({
                  id: r.id, name: r.name, url: r.html_url, description: r.description, language: r.language, stars: r.stargazers_count,
                })) : [],
              }))
            }).catch(() => {
              res.statusCode = 200
              res.end(JSON.stringify({ configured: false }))
            })
            return
          }
          if (url.pathname === '/api/brands') {
            if (req.method === 'GET') {
              res.statusCode = 200
              res.end(JSON.stringify(previewPortfolio.brands))
              return
            }
            const chunks: Buffer[] = []
            req.on('data', (c: Buffer) => chunks.push(c))
            req.on('end', () => {
              const body = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')
              if (req.method === 'POST') {
                const nextId = Math.max(0, ...previewPortfolio.brands.map(b => b.id)) + 1
                const created = { id: nextId, ...body }
                previewPortfolio.brands.push(created)
                res.statusCode = 201
                res.end(JSON.stringify(created))
                return
              }
              if (req.method === 'PUT') {
                const idx = previewPortfolio.brands.findIndex(b => b.id === body.id)
                if (idx === -1) { res.statusCode = 404; res.end(JSON.stringify({ error: 'Not found' })); return }
                previewPortfolio.brands[idx] = { ...previewPortfolio.brands[idx], ...body }
                res.statusCode = 200
                res.end(JSON.stringify(previewPortfolio.brands[idx]))
                return
              }
              if (req.method === 'DELETE') {
                previewPortfolio.brands = previewPortfolio.brands.filter(b => b.id !== body.id)
                res.statusCode = 200
                res.end(JSON.stringify({ ok: true }))
                return
              }
              res.statusCode = 405
              res.end(JSON.stringify({ error: 'Method not allowed' }))
            })
            return
          }
          if (url.pathname === '/api/messages') {
            if (req.method === 'POST') {
              const id = `preview-${Date.now()}`
              previewMessages.add(id)
              res.statusCode = 200
              res.end(JSON.stringify({ id }))
              return
            }
            if (req.method === 'GET' && url.searchParams.has('receipt')) {
              const receipt = url.searchParams.get('receipt') || ''
              res.statusCode = previewMessages.has(receipt) ? 200 : 404
              res.end(JSON.stringify(previewMessages.has(receipt) ? { id: receipt } : { error: 'Receipt not found' }))
              return
            }
          }
          res.statusCode = 503
          res.end(JSON.stringify({ error: 'Local preview mode: connect Supabase to enable this endpoint.' }))
        })
      },
    } satisfies Plugin, {
      name: 'studio-entrypoints',
      apply: 'build',
      writeBundle({ dir }) {
        if (!dir) return
        const page = readFileSync(join(dir, 'index.html'), 'utf8')
          .replace('<head>', '<head><meta name="robots" content="noindex,nofollow" />')
          .replaceAll(/<link rel="preload"[^>]+>/g, '')
        // Static entry points let Vercel serve direct admin visits and reloads.
        for (const route of ['', 'login', 'profile', 'skills', 'projects', 'journey', 'services', 'brands', 'messages', 'resume']) {
          const folder = join(dir, 'admin', route)
          mkdirSync(folder, { recursive: true })
          writeFileSync(join(folder, 'index.html'), page)
        }
      },
    } satisfies Plugin],
    server: { host: true, allowedHosts: true as const },
    envPrefix: ['VITE_', 'NEXT_PUBLIC_'],
    define: processEnvDefines,
  };
})

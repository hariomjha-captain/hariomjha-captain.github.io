import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, Facebook, Globe, Instagram, Youtube } from 'lucide-react'
import { ExternalLink, Modal, Title } from './Common'
import type { Brand } from '../lib/types'

type ThemeToken = {
  accent: string
  glow: string
  surface: string
}

const THEME_MAP: Array<[RegExp, ThemeToken]> = [
  [/red|horror|blood/i, { accent: '#c92a2a', glow: 'rgba(201, 42, 42, 0.22)', surface: 'rgba(42, 12, 14, 0.36)' }],
  [/white|clothing|silver.*white/i, { accent: '#e5e7eb', glow: 'rgba(229, 231, 235, 0.16)', surface: 'rgba(34, 36, 40, 0.38)' }],
  [/purple|dark/i, { accent: '#8b5cf6', glow: 'rgba(139, 92, 246, 0.22)', surface: 'rgba(28, 18, 46, 0.38)' }],
  [/yellow|fun/i, { accent: '#eab308', glow: 'rgba(234, 179, 8, 0.2)', surface: 'rgba(40, 33, 12, 0.34)' }],
  [/blue|tech/i, { accent: '#3b82f6', glow: 'rgba(59, 130, 246, 0.22)', surface: 'rgba(14, 26, 48, 0.38)' }],
  [/cyan|ai/i, { accent: '#06b6d4', glow: 'rgba(6, 182, 212, 0.22)', surface: 'rgba(11, 34, 42, 0.38)' }],
  [/silver|media/i, { accent: '#b8c0cc', glow: 'rgba(184, 192, 204, 0.18)', surface: 'rgba(28, 31, 36, 0.38)' }],
]

function resolveTheme(theme: string, name: string): ThemeToken {
  const source = `${theme} ${name}`
  const match = THEME_MAP.find(([pattern]) => pattern.test(source))
  return match ? match[1] : { accent: '#c6a76a', glow: 'rgba(198, 167, 106, 0.18)', surface: 'rgba(26, 23, 18, 0.36)' }
}

function initials(name: string) {
  const clean = name.replace(/^aevrox\s+/i, '').trim()
  if (!clean) return 'AX'
  return clean.slice(0, 2).toUpperCase()
}

type SocialItem = {
  key: 'instagram' | 'youtube' | 'facebook' | 'website'
  label: string
  url: string
  icon: typeof Globe
}

function brandSocials(brand: Brand): SocialItem[] {
  const list: SocialItem[] = [
    { key: 'instagram', label: 'Instagram', url: brand.instagram_url, icon: Instagram },
    { key: 'youtube', label: 'YouTube', url: brand.youtube_url, icon: Youtube },
    { key: 'facebook', label: 'Facebook', url: brand.facebook_url, icon: Facebook },
    { key: 'website', label: 'Website', url: brand.website_url, icon: Globe },
  ]
  return list.filter(item => Boolean(item.url && item.url.trim()))
}

function BrandLogo({ brand, accent }: { brand: Brand; accent: string }) {
  if (brand.logo_url) {
    return (
      <div className="aevrox-logo-frame">
        <img src={brand.logo_url} alt={`${brand.name} logo`} loading="lazy" width="56" height="56" />
      </div>
    )
  }
  return (
    <div className="aevrox-logo-frame aevrox-logo-monogram" style={{ borderColor: `${accent}55`, color: accent }} aria-hidden="true">
      <span>{initials(brand.name)}</span>
    </div>
  )
}

function BrandDetailModal({ brand, close }: { brand: Brand; close: () => void }) {
  const token = resolveTheme(brand.theme, brand.name)
  const socials = brandSocials(brand)
  const isActive = brand.status === 'active'
  return (
    <Modal label={brand.name} onClose={close} wide>
      <div className="modal-content detail aevrox-modal">
        <div className="aevrox-modal-head">
          <BrandLogo brand={brand} accent={token.accent} />
          <div>
            <div className="eyebrow">AEVROX ECOSYSTEM · {brand.category}</div>
            <h2>{brand.name}</h2>
          </div>
          <span className={'aevrox-badge ' + (isActive ? 'is-active' : 'is-soon')}>
            {isActive ? 'Active' : 'Coming Soon'}
          </span>
        </div>
        <p className="lead">{brand.description}</p>
        {brand.theme && (
          <div className="aevrox-theme-pill">
            <i style={{ background: token.accent }} />
            <span>Visual Identity: {brand.theme}</span>
          </div>
        )}
        {socials.length > 0 ? (
          <div className="aevrox-modal-links">
            {socials.map(({ key, label, url, icon: Icon }) => (
              <ExternalLink key={key} href={url}>
                <Icon size={16} />
                {label}
              </ExternalLink>
            ))}
          </div>
        ) : (
          <div className="notice">
            {isActive
              ? 'Official channels for this brand can be configured in the Portfolio Admin Studio.'
              : 'This AEVROX brand is currently in development. Official channels will be published at launch.'}
          </div>
        )}
      </div>
    </Modal>
  )
}

export default function AevroxEcosystem({ brands }: { brands: Brand[] }) {
  const visibleBrands = useMemo(() => brands.filter(b => b.status !== 'inactive'), [brands])
  const categories = useMemo(
    () => ['All', ...Array.from(new Set(visibleBrands.map(b => b.category).filter(Boolean)))],
    [visibleBrands]
  )
  const [filter, setFilter] = useState('All')
  const [selected, setSelected] = useState<Brand | null>(null)

  if (!visibleBrands.length) return null

  const activeFilter = categories.includes(filter) ? filter : 'All'
  const filtered = activeFilter === 'All' ? visibleBrands : visibleBrands.filter(b => b.category === activeFilter)

  return (
    <section id="ecosystem" className="section secondary-section aevrox-section" data-nav="ecosystem">
      <div className="shell">
        <div className="aevrox-header" data-reveal>
          <Title eyebrow="AEVROX ECOSYSTEM" accent="Multiple Worlds.">One Vision.</Title>
          <p className="aevrox-subtitle">An ecosystem of creativity, entertainment, fashion, and technology.</p>
          <p className="aevrox-description">
            AEVROX is my growing digital brand ecosystem, where different creative ideas transform into independent digital brands.
          </p>
        </div>

        <div className="filters" role="group" aria-label="Filter AEVROX brands by category" data-reveal>
          {categories.map(category => (
            <button
              key={category}
              type="button"
              aria-pressed={activeFilter === category}
              onClick={() => setFilter(category)}
            >
              {category}
            </button>
          ))}
        </div>

        <motion.div layout className="aevrox-grid">
          <AnimatePresence mode="popLayout">
            {filtered.map(brand => {
              const token = resolveTheme(brand.theme, brand.name)
              const socials = brandSocials(brand)
              const isActive = brand.status === 'active'
              const followUrl = brand.instagram_url || brand.youtube_url || brand.facebook_url || ''
              const visitUrl = brand.website_url || followUrl

              return (
                <motion.article
                  key={brand.id}
                  layout
                  initial={{ opacity: 0, y: 18, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.3 }}
                  className="aevrox-card"
                  style={{
                    '--brand-accent': token.accent,
                    '--brand-glow': token.glow,
                    '--brand-surface': token.surface,
                  } as React.CSSProperties}
                >
                  <div className="aevrox-card-top">
                    <BrandLogo brand={brand} accent={token.accent} />
                    <span className={'aevrox-badge ' + (isActive ? 'is-active' : 'is-soon')}>
                      {isActive ? 'Active' : 'Coming Soon'}
                    </span>
                  </div>

                  <div className="aevrox-card-body">
                    <span className="metadata">{brand.category}</span>
                    <h3>{brand.name}</h3>
                    <p>{brand.description}</p>
                  </div>

                  {socials.length > 0 && (
                    <div className="aevrox-socials" aria-label={`${brand.name} social links`}>
                      {socials.map(({ key, label, url, icon: Icon }) => (
                        <a
                          key={key}
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${brand.name} on ${label}`}
                          title={label}
                        >
                          <Icon size={16} />
                        </a>
                      ))}
                    </div>
                  )}

                  <div className="aevrox-actions">
                    {followUrl ? (
                      <a
                        href={followUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="aevrox-btn aevrox-btn-follow"
                      >
                        Follow <ArrowUpRight size={15} />
                      </a>
                    ) : (
                      <button
                        type="button"
                        className="aevrox-btn aevrox-btn-follow"
                        onClick={() => setSelected(brand)}
                      >
                        Follow
                      </button>
                    )}

                    {visitUrl ? (
                      <a
                        href={visitUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="aevrox-btn aevrox-btn-visit"
                      >
                        Visit Brand <ArrowUpRight size={15} />
                      </a>
                    ) : (
                      <button
                        type="button"
                        className="aevrox-btn aevrox-btn-visit"
                        onClick={() => setSelected(brand)}
                      >
                        Visit Brand <ArrowUpRight size={15} />
                      </button>
                    )}
                  </div>
                </motion.article>
              )
            })}
          </AnimatePresence>
        </motion.div>

        <p className="aevrox-tagline" data-reveal>
          AEVROX — One Identity. <em>Infinite Possibilities.</em>
        </p>

        {selected && <BrandDetailModal brand={selected} close={() => setSelected(null)} />}
      </div>
    </section>
  )
}

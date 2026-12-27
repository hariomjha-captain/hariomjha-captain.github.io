import { useCallback, useEffect, useRef, useState } from 'react'
import { useInView } from 'framer-motion'
import { ArrowUpRight, Github, RefreshCw, Star } from 'lucide-react'
import { errorText, request } from '../lib/api'
import { IS_STATIC } from '../lib/staticPortfolio'
import { ExternalLink } from './Common'

type GithubData = {
  configured: boolean; login: string; avatar: string; bio: string | null; url: string; stale?: boolean
  publicRepos: number; activity: Record<string, number> | null; asOf: number
  repos: { id: number; name: string; description: string | null; url: string; language: string | null; stars: number }[]
}
export default function GitHub({ username }: { username: string }) {
  const root = useRef<HTMLDivElement>(null)
  const nearby = useInView(root, { once: true, margin: '350px' })
  const [info, setInfo] = useState<GithubData | null>(null)
  const [error, setError] = useState('')
  const load = useCallback(() => {
    if (!IS_STATIC) {
      return request<GithubData>('github?user=' + encodeURIComponent(username))
        .then(feed => { setInfo(feed); setError('') })
        .catch(e => setError(errorText(e)))
    }
    const headers = { Accept: 'application/vnd.github+json' }
    return Promise.all([
      fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, { headers, signal: AbortSignal.timeout(7000) }).then(r => r.ok ? r.json() : Promise.reject(new Error('This GitHub profile could not be loaded.'))),
      fetch(`https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=6&type=owner`, { headers, signal: AbortSignal.timeout(7000) }).then(r => r.ok ? r.json() : []),
      fetch(`https://api.github.com/users/${encodeURIComponent(username)}/events/public?per_page=100`, { headers, signal: AbortSignal.timeout(7000) }).then(r => r.ok ? r.json() : null).catch(() => null),
    ]).then(([user, repos, events]) => {
      const activity: Record<string, number> | null = Array.isArray(events) ? {} : null
      if (activity && Array.isArray(events)) {
        for (const ev of events) {
          const date = ev.created_at?.slice(0, 10)
          if (date) activity[date] = (activity[date] || 0) + 1
        }
      }
      setInfo({
        configured: true,
        login: user.login,
        avatar: user.avatar_url,
        bio: user.bio,
        url: user.html_url,
        publicRepos: user.public_repos,
        activity,
        asOf: Date.now(),
        repos: Array.isArray(repos) ? repos.map((r: { id: number; name: string; html_url: string; description: string | null; language: string | null; stargazers_count: number }) => ({
          id: r.id, name: r.name, url: r.html_url, description: r.description, language: r.language, stars: r.stargazers_count,
        })) : [],
      })
      setError('')
    }).catch(e => setError(errorText(e)))
  }, [username])
  useEffect(() => { if (nearby && username) void load() }, [load, nearby, username])
  return <section className="github-section" aria-label="GitHub activity" ref={root}>
    <div className="shell" data-reveal>
      <div className="gh-head"><Github strokeWidth={1.5} /><h2>GitHub</h2>
        {info?.configured && <ExternalLink href={info.url}>View profile</ExternalLink>}
      </div>
      {!username || info?.configured === false ? <p className="gh-empty">No public GitHub profile is linked yet.</p> : error ? <div className="gh-empty"><p role="alert">{error}</p><button className="text-link mt-3" onClick={() => { setError(''); void load() }}><RefreshCw size={16} /> Retry</button></div> : !info ? <div className="gh-skeleton animate-pulse" aria-label="Loading repositories" /> : <>
        <div className="gh-profile">
          <img alt="" src={info.avatar} loading="lazy" width="54" height="54"/><div><strong>@{info.login}</strong><p>{info.publicRepos} public repositories</p></div>
          {info.bio && <p className="gh-bio">{info.bio}</p>}
        </div>
        {info.stale && <p className="text-muted mb-5">Showing cached public activity.</p>}
        {info.repos.length ? <div className="repo-grid">{info.repos.map(repo => <a key={repo.id} href={repo.url} target="_blank" rel="noopener noreferrer"><b>{repo.name}<ArrowUpRight size={17} /></b>{repo.description && <p>{repo.description}</p>}<span>{repo.language}<Star size={14}/>{repo.stars}</span></a>)}</div> : <p className="gh-empty">No public repositories yet.</p>}
        {info.activity && <div className="activity"><p>Recent public events · 28 days</p><div>{Array.from({ length: 28 }, (_, i) => {
          const date = new Date(info.asOf - (27 - i) * 86400000).toISOString().slice(0, 10)
          const count = info.activity?.[date] || 0
          return <span key={date} title={`${date}: ${count} public events`} aria-label={`${date}: ${count} public events`} style={{ background: count ? `rgba(182,202,200,${Math.min(0.88, .22 + count * .14)})` : undefined }} />
        })}</div><small>Based on GitHub’s public events feed, not a full contribution history.</small></div>}
      </>}
    </div>
  </section>
}

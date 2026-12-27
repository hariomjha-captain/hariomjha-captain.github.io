import { useCallback, useEffect, useState } from 'react'
import { Navigate, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import { ArrowUpRight, CodeXml, FileText, FolderOpen, GraduationCap, Inbox as Mailbox, LayoutDashboard, Mail, MailOpen, PanelsTopLeft, Pencil, Plus, RefreshCw, Sparkles, Trash2, UserRound } from 'lucide-react'
import { errorText, request, usePortfolio } from '../lib/api'
import { ErrorScreen, Loader, Modal, Monogram, Spinner } from '../components/Common'
import type { Collection, Entry, Inbox, Message, PortfolioData } from '../lib/types'
import { AuthProvider, Login, ProtectedRoute, SignOut } from './Auth'
import { useAuth } from '../lib/supabase'
import Editor, { type Save } from './Editor'
import './studio.css'

const headings: Record<string, string> = { overview: 'Overview', projects: 'Projects', skills: 'Skills', journey: 'Journey', services: 'Services', brands: 'AEVROX Brands', messages: 'Messages', profile: 'Profile', resume: 'Resume' }
const names: Record<Collection, string> = { skills: 'skill', projects: 'project', journey: 'milestone', services: 'service', brands: 'brand' }
function Sidebar({ tab }: { tab: string }) {
  const link = (page: string, Icon: typeof Mail) => <NavLink className={tab === page ? 'chosen' : ''} to={page === 'overview' ? '/admin' : '/admin/' + page} end><Icon size={18} />{headings[page]}</NavLink>
  return <aside className="studio-aside"><a className="logo" href="/" aria-label="Portfolio"><Monogram /></a>
    <nav>{link('overview', LayoutDashboard)}{link('projects', FolderOpen)}{link('skills', CodeXml)}{link('journey', GraduationCap)}{link('services', PanelsTopLeft)}{link('brands', Sparkles)}{link('messages', Mailbox)}{link('profile', UserRound)}{link('resume', FileText)}</nav>
    <SignOut />
  </aside>
}
function Overview({ data, inbox }: { data: PortfolioData; inbox: Inbox | null }) {
  function metric(to: string, label: string, value: number | string) {
    return <NavLink to={'/admin/' + to} className="metric"><span>{label}<ArrowUpRight size={18} /></span><strong>{value}</strong></NavLink>
  }
  return <div className="space-y-7">
    <div className="metrics">{metric('projects', 'Projects', data.projects.length)}{metric('skills', 'Skills', data.skills.length)}{metric('journey', 'Milestones', data.journey.length)}{metric('brands', 'AEVROX Brands', (data.brands || []).length)}{metric('messages', 'Unread', inbox?.unread ?? '—')}</div>
    <div className="studio-panel studio-overview"><h2>Portfolio settings</h2>
      <NavLink to="/admin/profile"><span><UserRound />Profile & statistics</span><ArrowUpRight /></NavLink>
      <NavLink to="/admin/profile"><span><CodeXml />GitHub · {data.profile.github_user ? '@' + data.profile.github_user : 'Not linked'}</span><ArrowUpRight /></NavLink>
      <NavLink to="/admin/resume"><span><FileText />Resume · {data.profile.resume_url ? 'Published' : 'Not published'}</span><ArrowUpRight /></NavLink>
      <NavLink to="/admin/messages"><span><Mail />Private contact inbox</span><ArrowUpRight /></NavLink>
      <p className="text-sm text-muted">Messages are stored here. Outbound email delivery is not connected.</p>
    </div>
  </div>
}
function ConfirmDelete({ title, remove, close }: { title: string; remove: () => Promise<void>; close: () => void }) {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  async function confirm() {
    setPending(true)
    try { await remove(); close() } catch (e) { setError(errorText(e)) } finally { setPending(false) }
  }
  return <Modal label="Confirm removal" onClose={close}><div className="modal-content detail"><h2>Delete entry?</h2><p>“{title}” will be permanently deleted. This cannot be undone.</p>{error && <p role="alert" className="field-error">{error}</p>}<div className="flex items-center gap-6 mt-7"><button className="pill danger" disabled={pending} onClick={confirm}>Delete {pending && <Spinner />}</button><button disabled={pending} onClick={close}>Cancel</button></div></div></Modal>
}
function Manage({ data, resource, save }: { data: PortfolioData; resource: Collection; save: Save }) {
  const [editing, setEditing] = useState<Entry | 'new' | null>(null)
  const [removing, setRemoving] = useState<Entry | null>(null)
  const [search, setSearch] = useState('')
  const items: Entry[] = data[resource] || []
  const title = (item: Entry) => 'name' in item ? item.name : item.title
  const subtitle = (item: Entry) => 'status' in item ? `${item.category} · ${item.status === 'active' ? 'Active' : item.status === 'coming_soon' ? 'Coming Soon' : 'Inactive'}` : 'kind' in item ? item.kind + ' · ' + item.period : 'category' in item ? item.category + ('concept' in item ? (item.concept ? ' · Concept' : '') : item.level ? ' · ' + item.level : '') : item.description
  const filtered = items.filter(it => `${title(it)} ${subtitle(it)}`.toLowerCase().includes(search.trim().toLowerCase()))
  const label = names[resource]
  return <>
    {resource === 'journey' && <p className="text-muted mb-5">Manage education, internships, work, certifications, achievements and learning milestones.</p>}
    {resource === 'brands' && <p className="text-muted mb-5">Manage your AEVROX Ecosystem brands, logos, categories, themes, status, and official social links.</p>}
    <div className="manager-toolbar"><input type="search" aria-label="Search entries" placeholder={'Search ' + resource} value={search} onChange={e => setSearch(e.target.value)} /><button className="pill gold" onClick={() => setEditing('new')}><Plus size={17} /> Add {label}</button></div>
    <div className="entry-list">{filtered.map(item => <div className="entry" key={item.id}>
      {'image_url' in item && item.image_url ? <img src={item.image_url} alt="" /> : null}
      {'logo_url' in item && item.logo_url ? <img src={item.logo_url} alt="" /> : null}
      <div className="entry-title"><strong>{title(item)}</strong><small>{subtitle(item)}</small></div>
      <button className="circle" aria-label={'Edit ' + title(item)} onClick={() => setEditing(item)}><Pencil /></button>
      <button className="circle remove" aria-label={'Delete ' + title(item)} onClick={() => setRemoving(item)}><Trash2 /></button>
    </div>)}{!filtered.length && <p className="empty-note">{search ? 'No entries match your search.' : 'No entries yet.'}</p>}</div>
    {editing && <Modal label={'Edit ' + label} onClose={() => setEditing(null)} wide><div className="modal-content"><h2 className="editor-title">{editing === 'new' ? 'Add ' : 'Edit '}{label}</h2><Editor row={editing === 'new' ? undefined : editing} kind={resource} save={save} done={() => setEditing(null)} next={Math.max(0, ...items.map(i => i.sort_order)) + 1} /></div></Modal>}
    {removing && <ConfirmDelete title={title(removing)} remove={() => save(resource, 'DELETE', { id: removing.id })} close={() => setRemoving(null)} />}
  </>
}
function Messages({ inbox, page, setPage, save }: { inbox: Inbox; page: number; setPage: (n: number) => void; save: Save }) {
  const [view, setView] = useState<Message | null>(null)
  const [remove, setRemove] = useState<Message | null>(null)
  const [error, setError] = useState('')
  async function mark(message: Message) {
    setError('')
    try { await save('messages', 'PUT', { id: message.id, seen: !message.seen }) } catch (e) { setError(errorText(e)) }
  }
  return <><p className="text-muted mb-5">{inbox.unread} unread · {inbox.total} total</p>{error && <p role="alert" className="field-error">{error}</p>}
    <div className="entry-list">{inbox.messages.map(m => <div key={m.id} className={'entry' + (!m.seen ? ' unread' : '')}>
      <button className="entry-title" onClick={() => { setView(m); if (!m.seen) void mark(m) }}><strong>{m.subject}</strong><small>{m.name} · {new Date(m.created_at).toLocaleString()}</small></button>
      <button className="circle" aria-label={m.seen ? 'Mark unread' : 'Mark read'} onClick={() => mark(m)}>{m.seen ? <MailOpen /> : <Mail />}</button><button className="circle remove" aria-label="Delete message" onClick={() => setRemove(m)}><Trash2 /></button>
    </div>)}{!inbox.messages.length && <p className="empty-note">There are no messages here.</p>}</div>
    {(page > 0 || inbox.total > 20) && <div className="mt-5 flex justify-between"><button className="text-link" disabled={!page} onClick={() => setPage(page - 1)}>Previous</button><button disabled={(page + 1) * 20 >= inbox.total} className="text-link" onClick={() => setPage(page + 1)}>Next</button></div>}
    {view && <Modal label={view.subject} onClose={() => setView(null)}><div className="modal-content detail"><div className="eyebrow">Message</div><h2>{view.subject}</h2><p>{view.name} · {view.email}<br />{new Date(view.created_at).toLocaleString()}</p><p>{view.message}</p><a href={'mailto:' + view.email + '?subject=' + encodeURIComponent('Re: ' + view.subject)} className="pill gold">Reply by email <ArrowUpRight size={16}/></a></div></Modal>}
    {remove && <ConfirmDelete title={remove.subject} remove={() => save('messages', 'DELETE', { id: remove.id })} close={() => setRemove(null)} />}
  </>
}
function Dashboard() {
  const { data, error, refresh, loading } = usePortfolio()
  const { session } = useAuth()
  const token = session?.access_token
  const [inbox, setInbox] = useState<Inbox | null>(null)
  const [mailError, setMailError] = useState('')
  const [page, setPage] = useState(0)
  const { pathname } = useLocation()
  const tab = pathname.split('/')[2] || 'overview'
  const getMail = useCallback(() => request<Inbox>('messages?page=' + page, 'GET', undefined, token)
    .then(mail => { setInbox(mail); setMailError('') })
    .catch(e => setMailError(errorText(e))), [page, token])
  useEffect(() => { void getMail() }, [getMail, tab])
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }) }, [tab])
  const save: Save = async (resource, method, body) => {
    await request(resource, method, body, token)
    if (resource === 'messages') await getMail()
    else await refresh()
  }
  if (!data) return loading ? <Loader /> : <ErrorScreen error={error} retry={refresh} />
  if (!Object.hasOwn(headings, tab)) return <Navigate to="/admin" replace />
  return <div className="studio-layout"><Sidebar tab={tab} /><main className="studio-main">
    <div className="studio-header"><div><div className="eyebrow">Portfolio studio</div><h1>{headings[tab]}</h1></div><a href="/" target="_blank" rel="noreferrer" className="text-link">View site <ArrowUpRight size={17}/></a></div>
    {error && <div className="field-error mb-6">{error} <button onClick={refresh}>Retry</button></div>}
    {mailError && <div className="field-error mb-6">{mailError} <button onClick={getMail}>Retry inbox</button></div>}
    <div className="admin-transition" key={tab}>
      {tab === 'overview' && <Overview data={data} inbox={inbox} />}
      {(tab === 'profile' || tab === 'resume') && <div className="studio-panel"><Editor kind={tab} row={data.profile} save={save}/></div>}
      {Object.hasOwn(names, tab) && <Manage data={data} resource={tab as Collection} save={save} />}
      {tab === 'messages' && <><button className="text-link float-right" onClick={getMail}><RefreshCw size={15}/> Refresh</button>{inbox ? <Messages inbox={inbox} page={page} setPage={setPage} save={save}/> : !mailError && <Spinner />}</>}
    </div>
  </main></div>
}
export default function Studio() {
  useEffect(() => { document.title = 'Portfolio Studio · Hariom Jha' }, [])
  return <AuthProvider><Routes><Route path="login" element={<Login />}/><Route path="*" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} /></Routes></AuthProvider>
}

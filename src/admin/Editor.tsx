import { useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react'
import { Check, ExternalLink as LinkIcon, FileText, UploadCloud } from 'lucide-react'
import { errorText, request } from '../lib/api'
import type { Collection, Entry, Profile } from '../lib/types'
import { Spinner } from '../components/Common'
import { useAuth } from '../lib/supabase'

export type EditorKind = Collection | 'profile' | 'resume'
export type Save = (resource: string, method: string, body: unknown) => Promise<void>
type EditorProps = { kind: EditorKind; row?: Profile | Entry; save: Save; done?: () => void; next?: number }
type Draft = Record<string, string | number | boolean | null | undefined>

function encodeFile(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result).split(',')[1])
    reader.onerror = () => reject(new Error('Could not read this file.'))
    reader.readAsDataURL(file)
  })
}
export default function Editor({ kind, row, save, done, next = 1 }: EditorProps) {
  const { session } = useAuth()
  const [draft, setDraft] = useState<Draft>(() => row ? { ...row } : { sort_order: next, concept: true, icon: 'layers', kind: 'Education', category: kind === 'skills' ? 'Frontend' : '', status: 'coming_soon' })
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  const busy = saving || uploading
  function change(name: string, value: Draft[string]) { setDraft(d => ({ ...d, [name]: value })); setSaved(false) }
  function input(name: string, label: string, max = 160, options: { optional?: boolean; area?: boolean; span?: boolean; hint?: string; type?: string; list?: string } = {}) {
    const props = {
      name, value: String(draft[name] ?? ''), required: !options.optional, maxLength: max,
      onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => change(name, e.target.value)
    }
    return <label className={'field' + (options.span || options.area ? ' full' : '')}>{label}
      {options.area ? <textarea rows={max > 1000 ? 5 : 3} {...props} /> : <input type={options.type || 'text'} list={options.list} {...props} />}
      {options.hint && <small>{options.hint}</small>}
    </label>
  }
  function number(name: string, label: string, hint?: string) {
    return <label className="field">{label}<input type="number" min={0} step={1} max={name === 'sort_order' ? 1000000 : 1000000000} name={name} value={String(draft[name] ?? '')} onChange={e => change(name, e.target.value === '' ? null : Number(e.target.value))} required={!hint} />{hint && <small>{hint}</small>}</label>
  }
  function checkbox(name: string, label: string) {
    return <label className="check-field"><input type="checkbox" checked={!!draft[name]} onChange={e => change(name, e.target.checked)} /> {label}</label>
  }
  function select(name: string, label: string, children: ReactNode) {
    return <label className="field">{label}<select value={String(draft[name])} onChange={e => change(name, e.target.value)}>{children}</select></label>
  }
  async function upload(e: ChangeEvent<HTMLInputElement>, key: string, pdf: boolean) {
    const file = e.target.files?.[0]
    if (!file) return
    e.target.value = ''; setUploading(true); setError(''); setSaved(false)
    try {
      if (file.size > 3000000) throw new Error('The file must be smaller than 3 MB.')
      const fileBase64 = await encodeFile(file)
      const result = await request<{ url: string }>('upload', 'POST', { fileBase64, fileName: file.name, contentType: file.type, kind: pdf ? 'resume' : 'image' }, session?.access_token)
      change(key, result.url)
    } catch (e) { setError(errorText(e)) }
    finally { setUploading(false) }
  }
  function media(key: string, label: string, pdf = false) {
    const url = String(draft[key] || '')
    const valid = /^https:\/\//i.test(url) || /^\/(images|files)\/[\w.-]+$/.test(url)
    return <div className="full media-field">
      {valid && (pdf ? <a className="pdf-link" href={url} target="_blank" rel="noopener noreferrer"><FileText /> Open current PDF <LinkIcon size={16} /></a> : <img src={url} alt="Current upload"/>)}
      {input(key, label + ' URL', 1800, { optional: pdf || key === 'logo_url', hint: 'Paste an HTTPS link or upload a file below. Save to publish.' })}
      <label className="upload-btn">{uploading ? <Spinner /> : <UploadCloud size={18} />}Upload {pdf ? 'PDF' : 'image'}<input type="file" className="sr-only" disabled={busy} accept={pdf ? 'application/pdf' : 'image/jpeg,image/webp,image/png'} onChange={e => upload(e, key, pdf)} /></label><small> {pdf ? 'PDF' : 'JPG, PNG, WebP'} · 3 MB max</small>
      {pdf && url && <button type="button" className="block mt-4 text-rose-300 text-sm" onClick={() => change(key, '')}>Remove resume</button>}
    </div>
  }
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); if (busy) return
    setSaving(true); setSaved(false); setError('')
    try {
      const values: Draft = kind === 'resume' ? { resume_url: draft.resume_url || '' } : { ...draft }
      if (kind === 'profile') delete values.resume_url
      await save(kind === 'resume' ? 'profile' : kind, row ? 'PUT' : 'POST', values)
      setSaved(true); done?.()
    } catch (e) { setError(errorText(e)) }
    finally { setSaving(false) }
  }
  return <form className="form-grid editor" onSubmit={submit}>
    {kind === 'profile' && <>
      <h3 className="full">Identity</h3>{input('name', 'Display name', 80)}{input('location', 'Location', 80)}
      {input('tagline', 'Tagline', 240, { span: true })}
      {input('role_list', 'Rotating roles', 350, { span: true, hint: 'Separate roles with commas.' })}
      {checkbox('available', 'Available for work')}
      <h3 className="full">Hero & about</h3>
      {input('headline_one', 'Headline · line 1', 35)}{input('headline_two', 'Headline · line 2', 35)}{input('headline_accent', 'Headline · gold line', 35, { span: true })}
      {input('intro', 'Introduction', 500, { area: true })}{input('bio', 'About me', 2600, { area: true })}
      {input('objective', 'Objectives', 700, { area: true })}{input('philosophy', 'Philosophy', 700, { area: true })}
      {media('portrait_url', 'Portrait')}
      <h3 className="full">Public contact details</h3>
      {input('email', 'Public email', 254, { type: 'email', optional: true })}
      {input('github_user', 'GitHub username', 39, { optional: true, hint: 'Also connects the public GitHub feed.' })}
      {input('instagram_url', 'Instagram URL', 1800, { optional: true, type: 'url' })}{input('linkedin_url', 'LinkedIn URL', 1800, { optional: true, type: 'url' })}
      <h3 className="full">Statistics</h3>
      {number('projects_count', 'Projects', 'Blank: count portfolio entries.')}{number('tech_count', 'Technologies', 'Blank: count published skills.')}
      {number('years_count', 'Years of experience', 'Blank: hidden.')}{number('contributions_count', 'GitHub contributions', 'Blank: hidden.')}
    </>}
    {kind === 'resume' && <><p className="text-muted full">Manage the PDF behind the Download Resume button. Clearing the URL and saving hides the button.</p>{media('resume_url', 'Resume', true)}</>}
    {kind === 'projects' && <>
      {input('title', 'Title', 90)}{input('category', 'Category', 60)}{input('description', 'Card description', 500, { area: true })}
      {media('image_url', 'Cover image')}
      {input('stack', 'Technologies', 350, { span: true, optional: true, hint: 'Separate technologies with commas.' })}
      {input('brief', 'Case study · brief', 4000, { area: true })}{input('approach', 'Case study · approach', 5000, { area: true })}
      {input('demo_url', 'Live demo URL (optional)', 1800, { type: 'url', optional: true })}{input('github_url', 'GitHub URL (optional)', 1800, { type: 'url', optional: true })}
      {checkbox('concept', 'Label as concept')}
    </>}
    {kind === 'skills' && <>
      {input('name', 'Skill', 70)}{input('category', 'Category', 50, { list: 'skill-categories' })}
      <datalist id="skill-categories"><option>Frontend</option><option>Backend</option><option>Database</option><option>Creative</option><option>Tools</option></datalist>
      {input('level', 'Level (optional)', 45, { optional: true, hint: 'Leave blank to show no proficiency claim.' })}
    </>}
    {kind === 'journey' && <>
      {select('kind', 'Entry type', <><option>Education</option><option>Internship</option><option>Work experience</option><option>Certification</option><option>Achievement</option><option>Learning milestone</option><option>Learning</option><option>Creative focus</option><option>Objective</option></>)}
      {input('period', 'Period or date', 80)}{input('title', 'Title', 160, { span: true })}{input('organisation', 'Organisation (optional)', 150, { span: true, optional: true })}{input('description', 'Description', 2000, { area: true })}
    </>}
    {kind === 'services' && <>
      {input('title', 'Title', 100)}{select('icon', 'Icon', <><option value="layers">Layers</option><option value="monitor">Monitor</option><option value="server">Server</option><option value="sparkles">Sparkles</option><option value="box">Cube</option><option value="pen">Pen tool</option></>)}
      {input('description', 'Description', 250, { area: true })}{input('detail', 'Learn more', 2500, { area: true })}
    </>}
    {kind === 'brands' && <>
      {input('name', 'Brand name', 90)}
      {input('category', 'Category', 80, { list: 'brand-categories' })}
      <datalist id="brand-categories">
        <option>Horror &amp; Entertainment</option>
        <option>Fashion &amp; Lifestyle</option>
        <option>Psychology &amp; Dark Content</option>
        <option>Entertainment</option>
        <option>Technology</option>
        <option>Artificial Intelligence</option>
        <option>Digital Media</option>
      </datalist>
      {select('status', 'Brand status', <><option value="active">Active</option><option value="coming_soon">Coming Soon</option><option value="inactive">Inactive (Hidden)</option></>)}
      {input('theme', 'Theme palette', 80, { optional: true, hint: 'e.g. Black + Blood Red, Black + Silver + White, Black + Cyan' })}
      {input('description', 'Short description', 600, { area: true })}
      {media('logo_url', 'Brand logo')}
      <h3 className="full">Social &amp; web links (optional)</h3>
      {input('website_url', 'Website URL', 1800, { type: 'url', optional: true })}
      {input('instagram_url', 'Instagram URL', 1800, { type: 'url', optional: true })}
      {input('youtube_url', 'YouTube URL', 1800, { type: 'url', optional: true })}
      {input('facebook_url', 'Facebook URL', 1800, { type: 'url', optional: true })}
    </>}
    {kind !== 'profile' && kind !== 'resume' && number('sort_order', 'Display order')}
    {error && <p className="full field-error" role="alert">{error}</p>}
    <div className="full editor-buttons"><button type="submit" className="pill gold" disabled={busy}>{row ? 'Save changes' : 'Publish entry'}{busy ? <Spinner /> : <Check size={17} />}</button>
      {done && <button type="button" disabled={busy} onClick={done}>Cancel</button>}
      {saved && <span className="text-emerald-300 text-sm" role="status">Changes saved.</span>}
    </div>
  </form>
}

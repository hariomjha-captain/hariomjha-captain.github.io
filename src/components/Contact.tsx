import { useImperativeHandle, useState, type FormEvent, type Ref } from 'react'
import { ArrowUpRight, Check, MapPin } from 'lucide-react'
import { errorText, request } from '../lib/api'
import { IS_STATIC } from '../lib/staticPortfolio'
import { Magnetic, Socials, Spinner, Status } from './Common'
import type { ConnectionProps } from '../lib/types'

export type Composer = { start: (subject: string) => void }
type ContactProps = ConnectionProps & { ref: Ref<Composer> }
export default function Contact({ profile, connect, ref }: ContactProps) {
  const [subject, setSubject] = useState('')
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [issues, setIssues] = useState<Record<string, string>>({})
  useImperativeHandle(ref, () => ({
    start(value) { setSubject(value); setSent(false); setIssues({}); setError('') }
  }), [])
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const form = event.currentTarget
    const data = new FormData(form)
    const read = (key: string) => String(data.get(key) || '').trim()
    const next: Record<string, string> = {}
    if (read('name').length < 2) next.name = 'Enter your name (at least 2 characters).'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(read('email'))) next.email = 'Enter a valid email address.'
    if (read('subject').length < 3) next.subject = 'Add a subject of at least 3 characters.'
    if (read('message').length < 10) next.message = 'Tell me a little more (at least 10 characters).'
    setIssues(next); setError('')
    if (Object.keys(next).length) { form.querySelector<HTMLElement>(`[name="${Object.keys(next)[0]}"]`)?.focus(); return }
    setBusy(true)
    try {
      if (IS_STATIC && profile.email) {
        if (read('website')) { setSent(true); form.reset(); setSubject(''); return }
        const res = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(profile.email)}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            name: read('name'),
            email: read('email'),
            _replyto: read('email'),
            _subject: `[Portfolio] ${read('subject')}`,
            message: read('message'),
            _template: 'table',
            _captcha: 'false',
          }),
          signal: AbortSignal.timeout(20000),
        })
        const json = await res.json().catch(() => null)
        if (!res.ok || json?.success === 'false') {
          throw new Error(json?.message || 'Could not send your message right now. Please try emailing directly.')
        }
        setSent(true); form.reset(); setSubject('')
        return
      }
      const result = await request<{ id: string }>('messages', 'POST', Object.fromEntries(data))
      const receipt = await request<{ id: string }>('messages?receipt=' + encodeURIComponent(result.id))
      if (!receipt.id || receipt.id !== result.id) throw new Error('Could not verify the saved message.')
      setSent(true); form.reset(); setSubject('')
    } catch (e) { setError(errorText(e)) }
    finally { setBusy(false) }
  }
  const issue = (key: string) => issues[key] ? <small className="field-error">{issues[key]}</small> : null
  return <section className="section contact" id="contact" data-nav="contact"><div className="shell contact-grid">
    <div data-reveal>
      <div className="eyebrow">Get in touch</div><h2>Have An Idea?<br />Let’s Build<br /><em>Something.</em></h2>
      {profile.email && <a className="email-link" href={'mailto:' + profile.email}>{profile.email} <ArrowUpRight size={18}/></a>}
      <div className="contact-status"><Status available={profile.available}/><div className="place"><MapPin />{profile.location}</div></div>
      <Socials profile={profile} connect={connect} withEmail />
    </div>
    <div className="contact-panel" data-reveal>
      {sent ? <div className="contact-success" role="status"><span className="circle"><Check /></span><h3>Message sent.</h3><p>{IS_STATIC ? `Thanks for reaching out — your message has been sent directly to ${profile.name}’s email inbox.` : `Your message was saved to ${profile.name}’s private portfolio inbox. No email was sent.`}</p><button type="button" className="text-link" onClick={() => setSent(false)}>Send another message <ArrowUpRight size={17} /></button></div> :
        <form onSubmit={submit} className="form-grid" noValidate>
          <label className="field">Name<input name="name" autoComplete="name" placeholder="Your name" maxLength={100} required aria-invalid={!!issues.name} />{issue('name')}</label>
          <label className="field">Email<input name="email" autoComplete="email" type="email" placeholder="you@example.com" maxLength={254} required aria-invalid={!!issues.email} />{issue('email')}</label>
          <label className="field full">Subject<input name="subject" value={subject} onChange={e => setSubject(e.target.value)} placeholder="What’s on your mind?" maxLength={160} required aria-invalid={!!issues.subject} />{issue('subject')}</label>
          <label className="field full">Message<textarea rows={5} name="message" placeholder="Tell me more about your idea…" maxLength={5000} required aria-invalid={!!issues.message} />{issue('message')}</label>
          <label aria-hidden="true" className="honey">Website<input type="text" tabIndex={-1} name="website" autoComplete="off" /></label>
          {error && <p role="alert" className="full field-error">{error}</p>}
          <div className="form-bottom full"><Magnetic><button type="submit" disabled={busy} className="pill gold">{busy ? <>Sending <Spinner /></> : <>Send Message <ArrowUpRight size={18} /></>}</button></Magnetic><small>{IS_STATIC ? 'Sent directly to my email inbox' : 'Delivered to my portfolio inbox'}</small></div>
        </form>}
    </div>
  </div></section>
}

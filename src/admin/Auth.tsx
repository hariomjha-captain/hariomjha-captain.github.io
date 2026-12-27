import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import type { Session } from '@supabase/supabase-js'
import { ArrowLeft, ArrowRight, LogOut, ShieldCheck } from 'lucide-react'
import { FcGoogle } from 'react-icons/fc'
import { signInWithGoogle } from '../lib/googleAuth'
import supabase, { Auth, useAuth } from '../lib/supabase'
import { request, errorText } from '../lib/api'
import { ErrorScreen, Loader, Monogram, Spinner } from '../components/Common'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => { setSession(data.session); setLoading(false) })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, current) => { setSession(current); setLoading(false) })
    return () => subscription.unsubscribe()
  }, [])
  return <Auth.Provider value={{ session, loading }}>{children}</Auth.Provider>
}
function AuthCard({ children }: { children: ReactNode }) {
  return <main className="auth-main"><div className="auth-card"><a href="/" className="logo" aria-label="Portfolio"><Monogram /></a>{children}<a href="/" className="return-link"><ArrowLeft size={15} /> Back to portfolio</a></div></main>
}
export function Login() {
  const { session, loading } = useAuth()
  const [signUp, setSignUp] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const [confirmation, setConfirmation] = useState(false)
  if (loading) return <Loader />
  if (session) return <Navigate to="/admin" replace />
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const email = String(data.get('email')).trim()
    const password = String(data.get('password'))
    setPending(true); setError(''); setConfirmation(false)
    try {
      const response = signUp ? await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin + '/admin' } }) : await supabase.auth.signInWithPassword({ email, password })
      if (response.error) throw response.error
      if (signUp && !response.data.session) setConfirmation(true)
    } catch (e) { setError(errorText(e)) }
    finally { setPending(false) }
  }
  return <AuthCard>
    <div className="eyebrow">Portfolio studio</div><h1>{signUp ? 'Create account' : 'Admin sign in'}</h1>
    {signUp && <p>Only an approved administrator can access the dashboard. A new account requires an invitation.</p>}
    <form onSubmit={handleSubmit} className="space-y-5">
      <label className="field">Email<input type="email" autoComplete="email" name="email" required maxLength={254} /></label>
      <label className="field">Password<input type="password" name="password" autoComplete={signUp ? 'new-password' : 'current-password'} minLength={signUp ? 12 : 1} required />{signUp && <small>At least 12 characters</small>}</label>
      {error && <p role="alert" className="field-error">{error}</p>}
      {confirmation && <p className="notice">Check your inbox and confirm your account before signing in.</p>}
      <button type="submit" className="pill gold w-full" disabled={pending}>{signUp ? 'Create account' : 'Sign in'} {pending ? <Spinner /> : <ArrowRight size={18}/>}</button>
    </form>
    <div className="auth-or">or</div>
    <button className="pill secondary w-full" onClick={() => signInWithGoogle(setError)}><FcGoogle size={20} /> Sign in with Google</button>
    <button className="auth-toggle" onClick={() => { setSignUp(!signUp); setError(''); setConfirmation(false) }}>{signUp ? 'Already registered? Sign in' : 'Have an invitation? Create an account'}</button>
  </AuthCard>
}
export function SignOut() {
  const [error, setError] = useState('')
  return <><button className="studio-link" onClick={async () => { const result = await supabase.auth.signOut({ scope: 'local' }); if (result.error) setError(result.error.message) }}><LogOut size={17} /> Sign out</button>{error && <p className="field-error">{error}</p>}</>
}
function AccessCheck({ token, children }: { token: string; children: ReactNode }) {
  const [role, setRole] = useState('')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)
  const verify = useCallback(() => request<{ role: string }>('access', 'GET', undefined, token)
    .then(account => { setRole(account.role); setError('') })
    .catch(e => { setError(errorText(e)); setRole('') }), [token])
  useEffect(() => { void verify() }, [verify])
  async function activate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setPending(true); setError('')
    try {
      const code = String(new FormData(event.currentTarget).get('code')).trim()
      await request('access', 'POST', { code }, token)
      await verify()
    } catch (e) { setError(errorText(e)) }
    finally { setPending(false) }
  }
  if (role === 'admin') return <>{children}</>
  if (!role) return error ? <ErrorScreen error={error} retry={() => { setError(''); void verify() }}/> : <Loader />
  return <AuthCard><div className="eyebrow"><ShieldCheck size={16}/> Restricted access</div><h1>Invitation required</h1>
    <p>You’re signed in, but this account does not have admin access. Redeem your private, single-use invitation to continue.</p>
    <form className="space-y-5" onSubmit={activate}>
      <label className="field">Invitation code<input type="password" name="code" autoComplete="off" required maxLength={128} minLength={20}/></label>
      {error && <p className="field-error" role="alert">{error}</p>}
      <button className="pill gold w-full" disabled={pending}>Activate admin access {pending ? <Spinner /> : <ArrowRight size={18}/>}</button>
    </form><div className="mt-6"><SignOut /></div></AuthCard>
}
export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { session, loading } = useAuth()
  if (loading) return <Loader />
  if (!session) return <Navigate to="/admin/login" replace />
  return <AccessCheck key={session.user.id} token={session.access_token}>{children}</AccessCheck>
}

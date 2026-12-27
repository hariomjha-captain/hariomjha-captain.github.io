function googleUrl() {
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID
  const redirectUri = import.meta.env.VITE_GOOGLE_AUTH_PROXY
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
  const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY
  if (!clientId || !redirectUri) return null
  const state = btoa(JSON.stringify({ origin: window.location.origin, appName: 'HJ Portfolio Studio', supabaseUrl, supabaseAnonKey }))
  return `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=openid%20email%20profile&prompt=select_account&state=${encodeURIComponent(state)}`
}

export function signInWithGoogle(onError: (reason: string) => void) {
  const url = googleUrl()
  if (!url) return onError('Google sign-in is not available. Use your email and password.')
  const mobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent)
  const popup = window.open(url, 'google-auth', mobile ? '' : 'width=500,height=600')
  if (!popup) return onError('Allow pop-ups to sign in with Google.')
  const handler = async (event: MessageEvent) => {
    if (event.source !== popup) return
    if (event.data?.type === 'google-auth-denied') {
      window.removeEventListener('message', handler)
      onError('Google sign-in was cancelled.')
      return
    }
    if (event.data?.type !== 'google-auth-success') return
    window.removeEventListener('message', handler)
    const { access_token, refresh_token } = event.data
    const { default: supabase } = await import('./supabase')
    const { error } = await supabase.auth.setSession({ access_token, refresh_token })
    if (error) onError(error.message)
  }
  window.addEventListener('message', handler)
}

export async function handleGoogleRedirect() {
  const hash = new URLSearchParams(window.location.hash.slice(1))
  if (!hash.has('google_auth_popup')) return
  const { default: supabase } = await import('./supabase')
  const { data, error } = await supabase.auth.getSession()
  if (!error && data.session) window.close()
}

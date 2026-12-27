import { useCallback, useEffect, useState } from 'react'
import type { PortfolioData } from './types'
import { IS_STATIC, staticPortfolio } from './staticPortfolio'

export function errorText(reason: unknown) {
  return reason instanceof Error ? reason.message : 'Something went wrong. Please try again.'
}

export async function request<T>(resource: string, method = 'GET', body?: unknown, token?: string): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  if (token) headers.Authorization = 'Bearer ' + token
  let res: Response
  try {
    res = await fetch('/api/' + resource, { method, headers, body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(26000) })
  } catch { throw new Error('Could not reach the server. Check your connection and try again.') }
  const data = await res.json().catch(() => null)
  if (!res.ok || data === null) throw new Error(data?.error || 'The server could not complete this request. Please try again.')
  return data as T
}

export function usePortfolio() {
  const [data, setData] = useState<PortfolioData | null>(() => IS_STATIC ? staticPortfolio : null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(!IS_STATIC)
  const load = useCallback(() => {
    if (IS_STATIC) {
      setData(staticPortfolio)
      setError('')
      setLoading(false)
      return Promise.resolve()
    }
    return request<PortfolioData>('portfolio')
      .then(site => { setData(site); setError('') })
      .catch(e => setError(errorText(e)))
      .finally(() => setLoading(false))
  }, [])
  const refresh = useCallback(() => { setLoading(true); setError(''); return load() }, [load])
  useEffect(() => { if (!IS_STATIC) void load() }, [load])
  return { data, error, loading, refresh }
}

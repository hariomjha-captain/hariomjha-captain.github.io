import { createClient, type Session } from '@supabase/supabase-js'
import { createContext, useContext } from 'react'

export const Auth = createContext<{ session: Session | null; loading: boolean }>({ session: null, loading: true })
export const useAuth = () => useContext(Auth)
const supabase = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY)
export default supabase

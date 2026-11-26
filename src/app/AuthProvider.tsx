import type { Session } from '@supabase/supabase-js'
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { AuthContext } from '@/app/authContext'
import { isDemoAuthenticated, setDemoAuthenticated } from '@/lib/auth'
import { isSupabaseConfigured, supabase } from '@/lib/supabase'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(isSupabaseConfigured)
  const [demoAuthenticated, setDemoAuthenticatedState] = useState(() => isDemoAuthenticated())

  useEffect(() => {
    if (!supabase) return

    let active = true

    supabase.auth.getSession().then(({ data }) => {
      if (!active) return
      setSession(data.session)
      setLoading(false)
    })

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
      setLoading(false)
    })

    return () => {
      active = false
      listener.subscription.unsubscribe()
    }
  }, [])

  const signInDemo = useCallback(() => {
    setDemoAuthenticated(true)
    setDemoAuthenticatedState(true)
  }, [])

  const signOut = useCallback(async () => {
    try {
      if (supabase) {
        await supabase.auth.signOut()
      }
    } finally {
      setDemoAuthenticated(false)
      setDemoAuthenticatedState(false)
      setSession(null)
    }
  }, [])

  const authenticated = isSupabaseConfigured ? Boolean(session) : demoAuthenticated
  const isDemo = !isSupabaseConfigured
  const user = session?.user ?? null

  const value = useMemo(
    () => ({
      loading,
      authenticated,
      isDemo,
      user,
      signInDemo,
      signOut,
    }),
    [loading, authenticated, isDemo, user, signInDemo, signOut],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

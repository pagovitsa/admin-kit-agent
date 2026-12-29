'use client'

import { createClient } from '@supabase/supabase-js'
import { createContext, use, useState, type ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { TextField } from '@/components/ui/text-field'
import { admin } from '@/config/admin'
import { roleSchema, type Role } from '@/lib/admin-policy'

export const el = admin.locale === 'el'
interface Session {
  key: string
  role: Role
  request: (path: string, init?: RequestInit) => Promise<Response>
  logout: () => void
}

const SessionContext = createContext<Session | null>(null)
export function useAdminSession() {
  const session = use(SessionContext)
  if (!session) throw Error('AdminSession is required')
  return session
}

export function AdminSession({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  if (session) return <SessionContext value={session}>{children}</SessionContext>
  async function login(form: FormData) {
    if (!url || !key || busy) return
    setBusy(true)
    setFailed(false)
    try {
      const client = createClient(url, key, {
        auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      })
      const { error } = await client.auth.signInWithPassword({
        email: String(form.get('email')).trim(),
        password: String(form.get('password')),
      })
      if (error) throw error
      const request = async (path: string, init?: RequestInit) => {
        if (!/^\/api\/admin(?:\/[a-z0-9-]+){0,2}(?:\?page=\d+&limit=\d+)?$/.test(path))
          throw Error('Invalid API path')
        const { data } = await client.auth.getSession()
        if (!data.session) {
          setSession(null)
          throw Error('Sign in again')
        }
        const headers = new Headers(init?.headers)
        headers.set('Authorization', 'Bearer ' + data.session.access_token)
        const response = await fetch(path, {
          ...init,
          headers,
          cache: 'no-store',
          redirect: 'error',
          credentials: 'omit',
        })
        if (response.status === 401 || response.status === 403) setSession(null)
        if (!response.ok) throw Error('Request failed')
        return response
      }
      const result = await request('/api/admin')
      const role = roleSchema.parse((await result.json()).role)
      setSession({
        role,
        request,
        key: crypto.randomUUID(),
        logout() {
          setSession(null)
          void client.auth.signOut({ scope: 'local' })
        },
      })
    } catch {
      setFailed(true)
    } finally {
      setBusy(false)
    }
  }
  return (
    <main data-admin-login="true" className="grid min-h-dvh place-items-center bg-canvas p-6">
      <Card className="w-full max-w-sm">
        <h1 className="mb-5 text-xl font-semibold">{admin.name}</h1>
        {!url || !key ? (
          <p role="alert">
            {el
              ? 'Απαιτείται ρύθμιση Supabase. Δες το BACKEND.md.'
              : 'Configure Supabase first. See BACKEND.md.'}
          </p>
        ) : (
          <form
            className="space-y-4"
            onSubmit={(event) => {
              event.preventDefault()
              void login(new FormData(event.currentTarget))
            }}
          >
            <TextField name="email" label="Email" type="email" autoComplete="username" isRequired />
            <TextField
              name="password"
              label={el ? 'Κωδικός' : 'Password'}
              type="password"
              autoComplete="current-password"
              isRequired
            />
            {failed && (
              <p role="alert" className="text-sm text-tone-danger-fg">
                {el
                  ? 'Αδυναμία σύνδεσης. Έλεγξε τα στοιχεία και την πρόσβασή σου.'
                  : 'Sign-in failed. Check your credentials and access.'}
              </p>
            )}
            <Button type="submit" className="w-full" isPending={busy}>
              {el ? 'Σύνδεση' : 'Sign in'}
            </Button>
          </form>
        )}
      </Card>
    </main>
  )
}

export function SessionBar() {
  const { role, logout } = useAdminSession()
  return (
    <div className="flex items-center justify-end gap-3 border-b border-line px-5 py-2 text-sm text-fg-muted">
      {role}
      <Button size="sm" variant="secondary" onPress={logout}>
        {el ? 'Αποσύνδεση' : 'Sign out'}
      </Button>
    </div>
  )
}

import { useContext } from 'react'
import { SessionContext } from './sessionContext'

export type SessionStatus = 'loading' | 'anonymous' | 'authenticated' | 'expired' | 'unknownClient' | 'configError'

export interface Session {
  status: SessionStatus
  email?: string
  isDev: boolean
  signIn: () => void
  signOut: () => void
  signInAgain: () => void
}

export function useSession(): Session {
  const session = useContext(SessionContext)
  if (session === null) throw new Error('useSession must be used inside an AuthGate')
  return session
}

import { createContext, useContext } from 'react'
import type { Session } from './useSession'

export interface DevSession {
  start: (accessToken: string) => void
}

export const SessionContext = createContext<Session | null>(null)

export const DevSessionContext = createContext<DevSession | null>(null)

export function useDevSession(): DevSession {
  const devSession = useContext(DevSessionContext)
  if (devSession === null) throw new Error('useDevSession must be used inside an AuthGate in a development build')
  return devSession
}

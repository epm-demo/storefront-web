import { useEffect, useEffectEvent, useLayoutEffect, useMemo, useState, type ReactNode } from 'react'
import { setAccessTokenProvider } from '../api/client'
import { subscribe } from '../api/sessionEvents'
import { clearCart } from '../domain/cartStorage'
import { useCart } from '../domain/useCart'
import { leaveTo, SIGN_IN_PATH } from './browserNavigation'
import { clearDevSession, readDevSession, writeDevSession } from './devSessionStorage'
import { reportAuthFailure } from './reportAuthFailure'
import { DevSessionContext, SessionContext, type DevSession } from './sessionContext'
import type { Session, SessionStatus } from './useSession'

export interface OidcSession {
  isLoading: boolean
  hasUser: boolean
  isExpired: boolean
  accessToken?: string
  email?: string
  logoutUrl: string
  signIn: () => Promise<void>
  removeUser: () => Promise<void>
}

type RejectedStatus = Extract<SessionStatus, 'expired' | 'unknownClient'>

interface Rejection {
  status: RejectedStatus
  wasDevSession: boolean
}

interface SessionState {
  isConfigError: boolean
  rejection?: Rejection
  devToken?: string
  oidc?: OidcSession
}

function resolveStatus({ isConfigError, rejection, devToken, oidc }: SessionState): SessionStatus {
  if (isConfigError) return 'configError'
  if (rejection) return rejection.status
  if (devToken !== undefined) return 'authenticated'
  if (oidc === undefined) return 'anonymous'
  if (oidc.isLoading) return 'loading'
  if (!oidc.hasUser) return 'anonymous'
  return oidc.isExpired ? 'expired' : 'authenticated'
}

function useAccessTokenProvider(accessToken: string | undefined): void {
  useLayoutEffect(() => {
    setAccessTokenProvider(() => accessToken)
    return () => setAccessTokenProvider(() => undefined)
  }, [accessToken])
}

function useSessionRejection(onRejected: (status: RejectedStatus) => void): void {
  const handleRejection = useEffectEvent(onRejected)
  useEffect(() => {
    const unsubscribeUnauthorized = subscribe('unauthorized', () => handleRejection('expired'))
    const unsubscribeForbidden = subscribe('forbidden', () => handleRejection('unknownClient'))
    return () => {
      unsubscribeUnauthorized()
      unsubscribeForbidden()
    }
  }, [])
}

interface SessionProviderProps {
  children: ReactNode
  isDev: boolean
  oidc?: OidcSession
}

export function SessionProvider({ children, isDev, oidc }: SessionProviderProps) {
  const cart = useCart()
  const [devToken, setDevToken] = useState(() => (isDev ? readDevSession() : undefined))
  const [rejection, setRejection] = useState<Rejection>()
  const status = resolveStatus({ isConfigError: oidc === undefined && !isDev, rejection, devToken, oidc })
  const accessToken = status === 'authenticated' ? (devToken ?? oidc?.accessToken) : undefined
  const isDevSession = rejection ? rejection.wasDevSession : devToken !== undefined
  const usesSignInPage = isDevSession || oidc === undefined

  useAccessTokenProvider(accessToken)

  const endStoredSession = (): Promise<void> => {
    clearDevSession()
    setDevToken(undefined)
    return oidc ? oidc.removeUser() : Promise.resolve()
  }

  useSessionRejection((rejectedStatus) => {
    if (accessToken === undefined) return
    setRejection((current) => current ?? { status: rejectedStatus, wasDevSession: devToken !== undefined })
    endStoredSession().catch(reportAuthFailure)
  })

  const signIn = () => {
    if (oidc === undefined) return
    setRejection(undefined)
    oidc.signIn().catch(reportAuthFailure)
  }

  const session: Session = {
    status,
    email: isDevSession ? undefined : oidc?.email,
    isDev,
    signIn,
    signOut: () => {
      cart.clear()
      clearCart()
      const destination = usesSignInPage ? SIGN_IN_PATH : oidc.logoutUrl
      endStoredSession().catch(reportAuthFailure).then(() => leaveTo(destination))
    },
    signInAgain: () => {
      const restart = usesSignInPage ? () => leaveTo(SIGN_IN_PATH) : signIn
      endStoredSession().catch(reportAuthFailure).then(restart)
    },
  }

  const devSession = useMemo<DevSession | null>(
    () =>
      isDev
        ? {
            start: (token) => {
              writeDevSession(token)
              setDevToken(token)
              setRejection(undefined)
            },
          }
        : null,
    [isDev],
  )

  return (
    <SessionContext.Provider value={session}>
      <DevSessionContext.Provider value={devSession}>{children}</DevSessionContext.Provider>
    </SessionContext.Provider>
  )
}

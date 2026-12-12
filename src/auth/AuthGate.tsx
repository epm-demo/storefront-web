import { useEffect, useMemo, type ReactNode } from 'react'
import { AuthProvider, useAuth } from 'react-oidc-context'
import { config as buildConfig, isOidcConfigured, type AppConfig } from '../config/config'
import { clearSigninParams } from './browserNavigation'
import { cognitoLogoutUrl, isSigninCallbackPath, oidcSettings } from './oidcSettings'
import { reportAuthFailure } from './reportAuthFailure'
import { SessionProvider, type OidcSession } from './SessionProvider'

interface AuthGateProps {
  children: ReactNode
  config?: AppConfig
  isDev?: boolean
}

interface OidcGateProps {
  children: ReactNode
  appConfig: AppConfig
  isDev: boolean
}

export function AuthGate({ children, config = buildConfig, isDev = import.meta.env.DEV }: AuthGateProps) {
  if (!isOidcConfigured(config)) {
    return <SessionProvider isDev={isDev}>{children}</SessionProvider>
  }
  return (
    <OidcAuthGate appConfig={config} isDev={isDev}>
      {children}
    </OidcAuthGate>
  )
}

function OidcAuthGate({ children, appConfig, isDev }: OidcGateProps) {
  const settings = useMemo(() => oidcSettings(appConfig), [appConfig])
  return (
    <AuthProvider {...settings} onSigninCallback={clearSigninParams} skipSigninCallback={!isSigninCallbackPath(appConfig)}>
      <OidcSessionProvider appConfig={appConfig} isDev={isDev}>
        {children}
      </OidcSessionProvider>
    </AuthProvider>
  )
}

function OidcSessionProvider({ children, appConfig, isDev }: OidcGateProps) {
  const auth = useAuth()

  useEffect(() => {
    if (auth.error === undefined) return
    reportAuthFailure(auth.error)
    clearSigninParams()
  }, [auth.error])

  const oidc: OidcSession = {
    isLoading: auth.isLoading,
    hasUser: auth.user != null,
    isExpired: auth.user?.expired ?? false,
    accessToken: auth.user?.access_token,
    email: auth.user?.profile.email,
    logoutUrl: cognitoLogoutUrl(appConfig),
    signIn: () => auth.signinRedirect(),
    removeUser: () => auth.removeUser(),
  }

  return (
    <SessionProvider isDev={isDev} oidc={oidc}>
      {children}
    </SessionProvider>
  )
}

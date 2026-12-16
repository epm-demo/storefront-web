export interface AppConfig {
  readonly apiBaseUrl: string
  readonly notificationApiBaseUrl: string
  readonly supplierName: string
  readonly oidcAuthority: string
  readonly oidcClientId: string
  readonly oidcRedirectUri: string
  readonly oidcPostLogoutRedirectUri: string
  readonly oidcLogoutUrl: string
  readonly oidcScopes: string
}

type Env = Readonly<Record<string, string | undefined>>

const DEFAULT_API_BASE_URL = '/api'
const DEFAULT_NOTIFICATION_API_BASE_URL = '/api/notification'
const DEFAULT_OIDC_SCOPES = 'openid email'

function textOrDefault(value: string | undefined, fallback: string): string {
  return value === undefined || value === '' ? fallback : value
}

export function readConfig(env: Env): AppConfig {
  return Object.freeze({
    apiBaseUrl: textOrDefault(env.VITE_API_BASE_URL, DEFAULT_API_BASE_URL),
    notificationApiBaseUrl: textOrDefault(
      env.VITE_NOTIFICATION_API_BASE_URL,
      DEFAULT_NOTIFICATION_API_BASE_URL,
    ),
    supplierName: textOrDefault(env.VITE_SUPPLIER_NAME, ''),
    oidcAuthority: textOrDefault(env.VITE_OIDC_AUTHORITY, ''),
    oidcClientId: textOrDefault(env.VITE_OIDC_CLIENT_ID, ''),
    oidcRedirectUri: textOrDefault(env.VITE_OIDC_REDIRECT_URI, ''),
    oidcPostLogoutRedirectUri: textOrDefault(env.VITE_OIDC_POST_LOGOUT_REDIRECT_URI, ''),
    oidcLogoutUrl: textOrDefault(env.VITE_OIDC_LOGOUT_URL, ''),
    oidcScopes: textOrDefault(env.VITE_OIDC_SCOPES, DEFAULT_OIDC_SCOPES),
  })
}

export function isOidcConfigured(appConfig: AppConfig): boolean {
  return (
    appConfig.oidcAuthority !== '' &&
    appConfig.oidcClientId !== '' &&
    appConfig.oidcRedirectUri !== ''
  )
}

export const config: AppConfig = readConfig(import.meta.env)

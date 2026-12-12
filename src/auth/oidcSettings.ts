import { WebStorageStateStore, type UserManagerSettings } from 'oidc-client-ts'
import type { AppConfig } from '../config/config'
import { SIGN_IN_PATH } from './browserNavigation'

const OIDC_STATE_PREFIX = 'oidc.state.'

export function oidcSettings(appConfig: AppConfig): UserManagerSettings {
  return {
    authority: appConfig.oidcAuthority,
    client_id: appConfig.oidcClientId,
    redirect_uri: appConfig.oidcRedirectUri,
    response_type: 'code',
    scope: appConfig.oidcScopes,
    automaticSilentRenew: false,
    userStore: new WebStorageStateStore({ store: window.sessionStorage }),
    stateStore: new WebStorageStateStore({ store: window.sessionStorage, prefix: OIDC_STATE_PREFIX }),
  }
}

export function cognitoLogoutUrl(appConfig: AppConfig): string {
  if (appConfig.oidcLogoutUrl === '' || appConfig.oidcPostLogoutRedirectUri === '') return SIGN_IN_PATH
  const clientId = encodeURIComponent(appConfig.oidcClientId)
  const logoutUri = encodeURIComponent(appConfig.oidcPostLogoutRedirectUri)
  return `${appConfig.oidcLogoutUrl}?client_id=${clientId}&logout_uri=${logoutUri}`
}

export function isSigninCallbackPath(appConfig: AppConfig): boolean {
  return window.location.pathname === new URL(appConfig.oidcRedirectUri, window.location.origin).pathname
}

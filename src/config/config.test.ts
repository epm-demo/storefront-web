import { describe, expect, it } from 'vitest'
import { isOidcConfigured, readConfig } from './config'

const FULL_OIDC_ENV = {
  VITE_OIDC_AUTHORITY: 'https://idp.example.test/pool',
  VITE_OIDC_CLIENT_ID: 'client',
  VITE_OIDC_REDIRECT_URI: 'https://app.example.test/callback',
}

describe('readConfig', () => {
  it('should apply defaults when the environment is empty', () => {
    const config = readConfig({})
    expect(config.apiBaseUrl).toBe('/api')
    expect(config.supplierName).toBe('')
    expect(config.oidcScopes).toBe('openid email')
    expect(config.oidcAuthority).toBe('')
  })

  it('should apply defaults when values are blank', () => {
    expect(readConfig({ VITE_API_BASE_URL: '', VITE_OIDC_SCOPES: '' }).apiBaseUrl).toBe('/api')
  })

  it('should read every variable when all are set', () => {
    const config = readConfig({
      ...FULL_OIDC_ENV,
      VITE_API_BASE_URL: '/v1',
      VITE_SUPPLIER_NAME: 'Acme',
      VITE_OIDC_POST_LOGOUT_REDIRECT_URI: 'https://app.example.test/',
      VITE_OIDC_LOGOUT_URL: 'https://idp.example.test/logout',
      VITE_OIDC_SCOPES: 'openid',
    })
    expect(config).toMatchObject({
      apiBaseUrl: '/v1',
      supplierName: 'Acme',
      oidcClientId: 'client',
      oidcPostLogoutRedirectUri: 'https://app.example.test/',
      oidcLogoutUrl: 'https://idp.example.test/logout',
      oidcScopes: 'openid',
    })
  })

  it('should return a frozen object', () => {
    expect(Object.isFrozen(readConfig({}))).toBe(true)
  })
})

describe('isOidcConfigured', () => {
  it('should be true when authority, client id and redirect uri are set', () => {
    expect(isOidcConfigured(readConfig(FULL_OIDC_ENV))).toBe(true)
  })

  it.each(['VITE_OIDC_AUTHORITY', 'VITE_OIDC_CLIENT_ID', 'VITE_OIDC_REDIRECT_URI'])(
    'should be false when %s is missing',
    (name) => {
      expect(isOidcConfigured(readConfig({ ...FULL_OIDC_ENV, [name]: '' }))).toBe(false)
    },
  )
})

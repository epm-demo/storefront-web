import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactNode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createApiClient } from '../api/client'
import { emitUnauthorized } from '../api/sessionEvents'
import { readConfig, type AppConfig } from '../config/config'
import { CART_STORAGE_KEY } from '../domain/cartStorage'
import { CartProvider } from '../domain/CartContext'
import { AuthGate } from './AuthGate'
import { leaveTo } from './browserNavigation'
import DevSignIn from './dev/DevSignIn'
import { useSession } from './useSession'

const oidc = vi.hoisted(() => ({
  auth: {
    isLoading: false,
    user: undefined as
      | { access_token: string; expired: boolean; profile: { email?: string } }
      | undefined,
    error: undefined as Error | undefined,
    signinRedirect: vi.fn(async () => undefined),
    removeUser: vi.fn(async () => undefined),
  },
}))

vi.mock('react-oidc-context', () => ({
  AuthProvider: ({ children }: { children: ReactNode }) => children,
  useAuth: () => oidc.auth,
}))

vi.mock('./browserNavigation', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./browserNavigation')>()),
  leaveTo: vi.fn(),
}))

const ACCESS_TOKEN = 'oidc-access-token'
const API_BASE_URL = 'http://localhost/api'

const oidcConfig: AppConfig = readConfig({
  VITE_OIDC_AUTHORITY: 'https://idp.example.test/pool',
  VITE_OIDC_CLIENT_ID: 'client-id',
  VITE_OIDC_REDIRECT_URI: 'https://larder.example.test/callback',
  VITE_OIDC_POST_LOGOUT_REDIRECT_URI: 'https://larder.example.test/signin',
  VITE_OIDC_LOGOUT_URL: 'https://auth.example.test/logout',
})
const unconfigured: AppConfig = readConfig({})

function SessionProbe() {
  const session = useSession()
  return (
    <>
      <output data-testid="status">{session.status}</output>
      <button type="button" onClick={session.signOut}>
        sign out
      </button>
    </>
  )
}

function renderGate(config: AppConfig, isDev: boolean, extra?: ReactNode) {
  return render(
    <CartProvider>
      <AuthGate config={config} isDev={isDev}>
        <SessionProbe />
        {extra}
      </AuthGate>
    </CartProvider>,
  )
}

function signInWithOidc() {
  oidc.auth.user = { access_token: ACCESS_TOKEN, expired: false, profile: { email: 'buyer@example.test' } }
}

async function sendRequestWith(status: number) {
  const fetchMock = vi.fn<typeof fetch>(async () => new Response(null, { status }))
  await act(() => createApiClient(API_BASE_URL, fetchMock).GET('/folders'))
  return (fetchMock.mock.calls[0]![0] as Request).headers.get('Authorization')
}

const status = () => screen.getByTestId('status').textContent

describe('AuthGate', () => {
  beforeEach(() => {
    oidc.auth.isLoading = false
    oidc.auth.user = undefined
    oidc.auth.error = undefined
  })

  afterEach(() => {
    vi.clearAllMocks()
    localStorage.clear()
    sessionStorage.clear()
  })

  it('should send the OIDC access token when authenticated', async () => {
    signInWithOidc()
    renderGate(oidcConfig, false)
    expect(status()).toBe('authenticated')
    expect(await sendRequestWith(200)).toBe(`Bearer ${ACCESS_TOKEN}`)
  })

  it('should report loading while the OIDC library initialises', () => {
    oidc.auth.isLoading = true
    renderGate(oidcConfig, false)
    expect(status()).toBe('loading')
  })

  it('should report expired and remove the user when the API emits unauthorized', async () => {
    signInWithOidc()
    renderGate(oidcConfig, false)
    act(() => emitUnauthorized())
    expect(status()).toBe('expired')
    expect(oidc.auth.removeUser).toHaveBeenCalledOnce()
    expect(await sendRequestWith(200)).toBeNull()
  })

  it('should report unknownClient when the API answers 403', async () => {
    signInWithOidc()
    renderGate(oidcConfig, false)
    await sendRequestWith(403)
    expect(status()).toBe('unknownClient')
    expect(oidc.auth.removeUser).toHaveBeenCalledOnce()
  })

  it('should clear the cart, remove the user and redirect to the Cognito logout on sign out', async () => {
    signInWithOidc()
    localStorage.setItem(CART_STORAGE_KEY, '[]')
    renderGate(oidcConfig, false)
    await userEvent.click(screen.getByRole('button', { name: 'sign out' }))
    expect(localStorage.getItem(CART_STORAGE_KEY)).toBeNull()
    expect(oidc.auth.removeUser).toHaveBeenCalledOnce()
    expect(leaveTo).toHaveBeenCalledWith(
      'https://auth.example.test/logout?client_id=client-id&logout_uri=https%3A%2F%2Flarder.example.test%2Fsignin',
    )
  })

  it('should report configError when OIDC is unconfigured outside development', () => {
    renderGate(unconfigured, false)
    expect(status()).toBe('configError')
  })

  it('should stay anonymous in development until the dev sign-in succeeds', async () => {
    renderGate(unconfigured, true, <DevSignIn />)
    expect(status()).toBe('anonymous')
    await userEvent.type(screen.getByRole('textbox'), '  client-sub  ')
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }))
    expect(status()).toBe('authenticated')
    expect(await sendRequestWith(200)).toMatch(/^Bearer [\w-]+\.[\w-]+\.$/)
    expect(localStorage.length).toBe(0)
  })
})

import { afterEach, describe, expect, it, vi } from 'vitest'
import { createApiClient, setAccessTokenProvider } from './client'
import { subscribe } from './sessionEvents'

const BASE_URL = 'http://localhost/api'

function respondWith(status: number) {
  return vi.fn<typeof fetch>(async () => new Response(null, { status }))
}

function sentRequest(fetchMock: ReturnType<typeof respondWith>): Request {
  return fetchMock.mock.calls[0]![0] as Request
}

describe('apiClient', () => {
  afterEach(() => {
    setAccessTokenProvider(() => undefined)
  })

  it('should send the bearer token when a token exists', async () => {
    const fetchMock = respondWith(200)
    setAccessTokenProvider(() => 'abc')
    await createApiClient(BASE_URL, fetchMock).GET('/folders')
    expect(sentRequest(fetchMock).headers.get('Authorization')).toBe('Bearer abc')
  })

  it('should omit the Authorization header when there is no token', async () => {
    const fetchMock = respondWith(200)
    await createApiClient(BASE_URL, fetchMock).GET('/folders')
    expect(sentRequest(fetchMock).headers.has('Authorization')).toBe(false)
  })

  it.each([
    [401, 'unauthorized'],
    [403, 'forbidden'],
  ] as const)('should emit %s as %s', async (status, event) => {
    const listener = vi.fn()
    const unsubscribe = subscribe(event, listener)
    await createApiClient(BASE_URL, respondWith(status)).GET('/folders')
    unsubscribe()
    expect(listener).toHaveBeenCalledOnce()
  })

  it.each([
    [403, 'unauthorized'],
    [401, 'forbidden'],
    [200, 'unauthorized'],
    [200, 'forbidden'],
  ] as const)('should not emit on status %s as %s', async (status, event) => {
    const listener = vi.fn()
    const unsubscribe = subscribe(event, listener)
    await createApiClient(BASE_URL, respondWith(status)).GET('/folders')
    unsubscribe()
    expect(listener).not.toHaveBeenCalled()
  })

  it('should stop notifying a listener when it has unsubscribed', async () => {
    const listener = vi.fn()
    subscribe('unauthorized', listener)()
    await createApiClient(BASE_URL, respondWith(401)).GET('/folders')
    expect(listener).not.toHaveBeenCalled()
  })
})

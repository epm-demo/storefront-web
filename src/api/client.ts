import createClient, { type Middleware } from 'openapi-fetch'
import { config } from '../config/config'
import type { paths as NotificationPaths } from './notificationSchema'
import type { paths } from './schema'
import { emitForbidden, emitUnauthorized } from './sessionEvents'

type AccessTokenProvider = () => string | undefined

const HTTP_UNAUTHORIZED = 401
const HTTP_FORBIDDEN = 403

let accessTokenProvider: AccessTokenProvider = () => undefined

export function setAccessTokenProvider(provider: AccessTokenProvider): void {
  accessTokenProvider = provider
}

const sessionMiddleware: Middleware = {
  onRequest({ request }) {
    const token = accessTokenProvider()
    if (token) {
      request.headers.set('Authorization', `Bearer ${token}`)
    }
    return request
  },
  onResponse({ response }) {
    if (response.status === HTTP_UNAUTHORIZED) {
      emitUnauthorized()
    } else if (response.status === HTTP_FORBIDDEN) {
      emitForbidden()
    }
    return response
  },
}

export function createApiClient<Paths extends object = paths>(baseUrl: string, fetchImpl?: typeof fetch) {
  const client = createClient<Paths>({ baseUrl, ...(fetchImpl ? { fetch: fetchImpl } : {}) })
  client.use(sessionMiddleware)
  return client
}

export const apiClient = createApiClient(config.apiBaseUrl)

export const notificationClient = createApiClient<NotificationPaths>(config.notificationApiBaseUrl)

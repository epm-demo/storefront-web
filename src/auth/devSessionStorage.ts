const DEV_SESSION_KEY = 'larder.dev.session'

export function readDevSession(storage: Storage = sessionStorage): string | undefined {
  return storage.getItem(DEV_SESSION_KEY) ?? undefined
}

export function writeDevSession(accessToken: string, storage: Storage = sessionStorage): void {
  storage.setItem(DEV_SESSION_KEY, accessToken)
}

export function clearDevSession(storage: Storage = sessionStorage): void {
  storage.removeItem(DEV_SESSION_KEY)
}

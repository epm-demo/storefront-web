export const SIGN_IN_PATH = '/signin'

export function leaveTo(url: string): void {
  window.location.assign(url)
}

export function clearSigninParams(): void {
  window.history.replaceState({}, document.title, window.location.pathname)
}

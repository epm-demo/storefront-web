const DEV_TOKEN_LIFETIME_SECONDS = 8 * 60 * 60

function base64Url(text: string): string {
  const bytes = new TextEncoder().encode(text)
  const binary = Array.from(bytes, (byte) => String.fromCharCode(byte)).join('')
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

export function mintDevToken(sub: string, now: number = Date.now()): string {
  const subject = sub.trim()
  if (subject === '') throw new RangeError('A dev token needs a non-blank sub')
  const header = base64Url(JSON.stringify({ alg: 'none' }))
  const exp = Math.floor(now / 1000) + DEV_TOKEN_LIFETIME_SECONDS
  const payload = base64Url(JSON.stringify({ sub: subject, exp, token_use: 'access' }))
  return `${header}.${payload}.`
}

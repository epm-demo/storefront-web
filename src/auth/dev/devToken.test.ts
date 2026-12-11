import { describe, expect, it } from 'vitest'
import { mintDevToken } from './devToken'

const NOW = Date.UTC(2026, 0, 1, 12, 0, 0)
const SUB = '3f6c1a2e-8d4b-4c1e-9a7f-2b5d6e8f0a1c'
const EIGHT_HOURS_IN_SECONDS = 8 * 60 * 60
const BASE64URL_SEGMENT = /^[A-Za-z0-9_-]+$/

function decodeSegment(segment: string): unknown {
  const base64 = segment.replace(/-/g, '+').replace(/_/g, '/')
  return JSON.parse(atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, '=')))
}

describe('mintDevToken', () => {
  it('should produce three dot-separated parts with an empty signature', () => {
    const token = mintDevToken(SUB, NOW)
    expect(token.split('.')).toHaveLength(3)
    expect(token.endsWith('.')).toBe(true)
  })

  it('should declare alg none in the header', () => {
    const [header] = mintDevToken(SUB, NOW).split('.')
    expect(decodeSegment(header!)).toEqual({ alg: 'none' })
  })

  it('should carry the sub, an eight hour expiry and the access token use', () => {
    const [, payload] = mintDevToken(SUB, NOW).split('.')
    expect(decodeSegment(payload!)).toEqual({ sub: SUB, exp: NOW / 1000 + EIGHT_HOURS_IN_SECONDS, token_use: 'access' })
  })

  it('should encode header and payload as base64url without padding', () => {
    const [header, payload] = mintDevToken('subject-needing-padding?>', NOW).split('.')
    expect(header).toMatch(BASE64URL_SEGMENT)
    expect(payload).toMatch(BASE64URL_SEGMENT)
  })

  it('should trim the sub', () => {
    const [, payload] = mintDevToken(`  ${SUB}  `, NOW).split('.')
    expect(decodeSegment(payload!)).toMatchObject({ sub: SUB })
  })

  it('should reject a blank sub', () => {
    expect(() => mintDevToken('   ', NOW)).toThrow(RangeError)
  })
})

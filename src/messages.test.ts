import { describe, expect, it } from 'vitest'
import { endWithFullStop } from './messages'

describe('endWithFullStop', () => {
  it('should append a full stop when the text has no closing punctuation', () => {
    expect(endWithFullStop('Supplier system is unavailable')).toBe('Supplier system is unavailable.')
  })

  it.each(['Done.', 'Really?', 'Stop!'])('should keep %s unchanged', (text) => {
    expect(endWithFullStop(text)).toBe(text)
  })
})

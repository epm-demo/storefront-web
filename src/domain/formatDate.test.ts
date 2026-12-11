import { formatDate, formatDateTime } from './formatDate'

describe('formatDateTime', () => {
  it('should format local time in en-GB 24h when given an ISO instant', () => {
    const iso = new Date(2026, 11, 11, 12, 31).toISOString()
    expect(formatDateTime(iso)).toBe('11 Dec 2026, 12:31')
  })

  it('should show 00 hours and no leading zero on the day when after midnight', () => {
    const iso = new Date(2026, 10, 1, 0, 5).toISOString()
    expect(formatDateTime(iso)).toBe('1 Nov 2026, 00:05')
  })
})

describe('formatDateTime months', () => {
  it('should render September as Sep and pad hours and minutes when morning', () => {
    const iso = new Date(2026, 8, 3, 9, 5).toISOString()
    expect(formatDateTime(iso)).toBe('3 Sep 2026, 09:05')
  })
})

describe('formatDate', () => {
  it('should render September as Sep when given a date-only string', () => {
    expect(formatDate('2026-09-15')).toBe('15 Sep 2026')
  })

  it('should keep the calendar day when parsing a date-only string', () => {
    expect(formatDate('2026-11-01')).toBe('1 Nov 2026')
    expect(formatDate('2026-12-31')).toBe('31 Dec 2026')
  })
})

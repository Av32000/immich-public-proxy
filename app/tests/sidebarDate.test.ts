import { describe, expect, it } from 'vitest'
import { formatDate, formatWallClock } from '../src/client/sidebar'

// The locale is pinned to en-US throughout: formatDate follows the system
// locale by default, which would make these assertions machine-dependent.
// `\s` before AM/PM, as ICU may use a narrow no-break space there.

describe('sidebar date formatting', () => {
  const capturedAt = '2025-10-18T06:28:54.000Z'

  it('formats the capture instant in the photo IANA timezone', () => {
    expect(formatDate(capturedAt, 'Asia/Singapore', 'en-US')).toMatch(/^October 18, 2025 at 2:28\sPM GMT\+08:00$/)
  })

  it('supports legacy fixed-offset timezones from Immich', () => {
    expect(formatDate(capturedAt, 'UTC+8', 'en-US')).toMatch(/^October 18, 2025 at 2:28\sPM GMT\+08:00$/)
  })

  it('falls back to local formatting for an unknown timezone', () => {
    expect(formatDate(capturedAt, 'Not/AZone', 'en-US')).toMatch(/^October 1[78], 2025 at \d{1,2}:\d{2}\s[AP]M$/)
  })

  it('retains the original value when the timestamp is invalid', () => {
    expect(formatDate('not-a-date', 'Asia/Singapore', 'en-US')).toBe('not-a-date')
  })
})

describe('sidebar wall-clock formatting', () => {
  // localDateTime carries the photographer's wall-clock with a nominal Z;
  // it must render exactly as written, with no offset label, for any viewer.
  it('renders the wall-clock on one line with no offset label', () => {
    expect(formatWallClock('2026-07-31T16:22:10.000Z', 'en-US')).toMatch(/^July 31, 2026 at 4:22\sPM$/)
  })

  it('retains the original value when the timestamp is invalid', () => {
    expect(formatWallClock('not-a-date', 'en-US')).toBe('not-a-date')
  })
})

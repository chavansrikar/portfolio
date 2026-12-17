import { describe, expect, it } from 'vitest'
import { GLYPH_HEIGHT, makeRainColumn, toAscii, toAsciiString } from './ascii'

describe('ASCII engine', () => {
  it('renders five rows of six columns per character', () => {
    const rows = toAscii('A')
    expect(rows).toHaveLength(5)
    expect(rows.every((row) => row.length === 6)).toBe(true)
    expect(rows[0]).toContain('█')
  })

  it('separates characters with one spacer column', () => {
    const rows = toAscii('AB')
    expect(rows).toHaveLength(GLYPH_HEIGHT - 1)
    expect(rows.every((row) => row.length === 12)).toBe(true)
  })

  it('renders unknown characters as a full block', () => {
    expect(toAscii('€')).toEqual(toAscii('█'))
  })

  it('uppercases input and joins rows with newlines', () => {
    const joined = toAsciiString('cs')
    expect(joined).toBe(toAsciiString('CS'))
    expect(joined.split('\n')).toHaveLength(5)
  })

  it('generates deterministic rain columns from a seed', () => {
    const a = makeRainColumn(6, 3, 12)
    const b = makeRainColumn(6, 3, 12)
    expect(a).toEqual(b)
    expect(a).toHaveLength(3)
    expect(a.every((row) => row.length === 6)).toBe(true)
    expect(makeRainColumn(6, 3, 13)).not.toEqual(a)
  })
})

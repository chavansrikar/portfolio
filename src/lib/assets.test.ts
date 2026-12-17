import { afterEach, describe, expect, it, vi } from 'vitest'

describe('asset URLs', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.resetModules()
  })

  it('prefixes public files with the deployment base', async () => {
    vi.resetModules()
    vi.stubEnv('BASE_URL', '/portfolio/')
    const { asset } = await import('./assets')
    expect(asset('/earth/blue-marble.jpg')).toBe('/portfolio/earth/blue-marble.jpg')
    expect(asset('portrait-alt.webp')).toBe('/portfolio/portrait-alt.webp')
  })

  it('uses the root base when no subpath is configured', async () => {
    vi.resetModules()
    vi.stubEnv('BASE_URL', '/')
    const { asset } = await import('./assets')
    expect(asset('/favicon.svg')).toBe('/favicon.svg')
  })
})

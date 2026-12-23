import { afterEach, describe, expect, test, vi } from 'vitest'
import { createApiClient } from '../apiClient.js'

const api = createApiClient({ baseUrl: '/api/test', emailHeader: 'x-test-email', storageKey: 'testEmail' })

function answer(status, body) {
  return Promise.resolve(new Response(JSON.stringify(body), { status }))
}

afterEach(() => {
  vi.unstubAllGlobals()
  sessionStorage.clear()
})

describe('createApiClient', () => {
  test('login saves the email only when it is right', async () => {
    vi.stubGlobal('fetch', vi.fn(() => answer(401, {})))
    expect(await api.login('wrong@x.y')).toEqual({ ok: false, expired: false })
    expect(api.getEmail()).toBeNull()

    vi.stubGlobal('fetch', vi.fn(() => answer(403, {})))
    expect(await api.login('late@x.y')).toEqual({ ok: false, expired: true })

    vi.stubGlobal('fetch', vi.fn(() => answer(200, {})))
    expect(await api.login('me@x.y')).toEqual({ ok: true, expired: false })
    expect(api.getEmail()).toBe('me@x.y')
  })

  test('request sends the email header and a JSON body', async () => {
    sessionStorage.setItem('testEmail', 'me@x.y')
    const fetch = vi.fn(() => answer(200, { done: true }))
    vi.stubGlobal('fetch', fetch)

    expect(await api.request('/things', { method: 'PUT', body: { a: 1 } })).toEqual({ done: true })
    const [url, options] = fetch.mock.calls[0]
    expect(url).toBe('/api/test/things')
    expect(options.headers).toEqual({ 'x-test-email': 'me@x.y', 'Content-Type': 'application/json' })
    expect(options.body).toBe('{"a":1}')
  })

  test('a failed request throws with the status and the code', async () => {
    vi.stubGlobal('fetch', vi.fn(() => answer(400, { code: 'SLUG_RESERVED', message: 'This slug is reserved' })))
    await expect(api.request('/things')).rejects.toMatchObject({ status: 400, code: 'SLUG_RESERVED' })
  })
})

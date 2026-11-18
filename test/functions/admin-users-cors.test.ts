import assert from 'node:assert/strict'
import { test } from 'node:test'
import { preflightResponseFor, withCorsHeaders } from '../../supabase/functions/admin-users/cors.ts'

const FUNCTION_URL = 'http://127.0.0.1:54321/functions/v1/admin-users'

const requestFrom = (origin: string) => new Request(FUNCTION_URL, { method: 'OPTIONS', headers: { origin } })

const allowedOriginOf = (response: Response) => response.headers.get('access-control-allow-origin')

test('allows the local dev server and the production site to call the function', () => {
  const origins = ['http://localhost:3100', 'http://127.0.0.1:3100', 'https://cronowod.jony.dev']
  assert.deepEqual(origins.map(origin => allowedOriginOf(preflightResponseFor(requestFrom(origin)))), origins)
})

test('gives any other origin no permission to call the function', () => {
  assert.equal(allowedOriginOf(preflightResponseFor(requestFrom('https://evil.example'))), null)
})

test('answers a preflight with no content and the headers the Supabase client sends', () => {
  const response = preflightResponseFor(requestFrom('https://cronowod.jony.dev'))
  assert.equal(response.status, 204)
  assert.match(String(response.headers.get('access-control-allow-headers')), /authorization, x-client-info, apikey, content-type/)
})

test('adds the CORS headers to a response and keeps its status and body', async () => {
  const response = withCorsHeaders(requestFrom('https://cronowod.jony.dev'), Response.json({ code: 'not_gym_admin' }, { status: 403 }))
  assert.equal(response.status, 403)
  assert.equal(allowedOriginOf(response), 'https://cronowod.jony.dev')
  assert.equal(response.headers.get('vary'), 'Origin')
  assert.deepEqual(await response.json(), { code: 'not_gym_admin' })
})

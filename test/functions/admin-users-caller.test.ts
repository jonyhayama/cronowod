import assert from 'node:assert/strict'
import { test } from 'node:test'
import { callerOf } from '../../supabase/functions/admin-users/action-context.ts'
import { AdminUsersError } from '../../supabase/functions/admin-users/errors.ts'

const USER_ID = '00000000-0000-4000-8000-000000000101'

const isAnonymousCallerError = (error: unknown) => error instanceof AdminUsersError && error.code === 'anonymous_caller'

test('takes the caller from the subject of a signed-in user\'s token', () => {
  assert.deepEqual(callerOf({ sub: USER_ID, role: 'authenticated', is_anonymous: false }), { id: USER_ID })
})

test('rejects an anonymous user, such as a TV', () => {
  assert.throws(() => callerOf({ sub: USER_ID, role: 'authenticated', is_anonymous: true }), isAnonymousCallerError)
})

test('rejects a token that does not say whether the user is anonymous', () => {
  assert.throws(() => callerOf({ sub: USER_ID, role: 'authenticated' }), isAnonymousCallerError)
})

test('rejects a request without token claims', () => {
  assert.throws(() => callerOf(null), isAnonymousCallerError)
})

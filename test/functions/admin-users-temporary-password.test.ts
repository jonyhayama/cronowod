import assert from 'node:assert/strict'
import { test } from 'node:test'
import { generateTemporaryPassword } from '../../supabase/functions/admin-users/temporary-password.ts'

const SAMPLE_SIZE = 200

test('makes four groups of four lowercase letters and digits without look-alike characters', () => {
  assert.match(generateTemporaryPassword(), /^[a-hjkmnp-z2-9]{4}(-[a-hjkmnp-z2-9]{4}){3}$/)
})

test('makes a different password every time', () => {
  const passwords = new Set(Array.from({ length: SAMPLE_SIZE }, generateTemporaryPassword))
  assert.equal(passwords.size, SAMPLE_SIZE)
})

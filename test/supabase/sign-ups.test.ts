import assert from 'node:assert/strict'
import { after, test } from 'node:test'
import {
  CAPTCHA_TOKEN,
  createAccount,
  deleteTestAccounts,
  deleteUsers,
  publicClient,
  serviceClient,
  signIn,
  signInAnonymously,
  uniqueEmail
} from './local-stack.ts'

const service = serviceClient()

const anonymousUserIds: string[] = []

after(async () => {
  await deleteUsers(service, anonymousUserIds)
  await deleteTestAccounts(service)
})

const userIdByEmail = async (email: string) => {
  const { data, error } = await service.rpc('user_id_by_email', { email })
  if (error) throw error
  return data
}

test('a visitor cannot sign up with an email and a password', async () => {
  const email = uniqueEmail('visitor')
  const { error } = await publicClient().auth.signUp({ email, password: 'visitor-password', options: { captchaToken: CAPTCHA_TOKEN } })

  assert.deepEqual({ status: error?.status, message: error?.message }, { status: 403, message: 'Sign-ups are closed: an admin creates coach accounts' })
  assert.equal(await userIdByEmail(email), null)
})

test('a visitor cannot sign up by claiming the must-change-password flag in their user data', async () => {
  const email = uniqueEmail('forger')
  const { error } = await publicClient().auth.signUp({
    email,
    password: 'forger-password',
    options: { captchaToken: CAPTCHA_TOKEN, data: { must_change_password: true } }
  })

  assert.equal(error?.status, 403)
  assert.equal(await userIdByEmail(email), null)
})

test('a TV signs in anonymously', async () => {
  const { session, error } = await signInAnonymously()
  if (session) anonymousUserIds.push(session.user.id)

  assert.equal(error, null)
  assert.equal(session?.user.is_anonymous, true)
})

test('an account created through the admin API signs in with its password', async () => {
  const account = await createAccount(service, 'password-login')
  const { session, error } = await signIn(account.email, account.password)

  assert.equal(error, null)
  assert.equal(session?.user.id, account.id)
})

test('a TV cannot sign in anonymously without a CAPTCHA token', async () => {
  const { error } = await publicClient().auth.signInAnonymously()
  assert.deepEqual({ status: error?.status, code: error?.code }, { status: 400, code: 'captcha_failed' })
})

test('an account cannot sign in with its password without a CAPTCHA token', async () => {
  const account = await createAccount(service, 'no-captcha-login')
  const { error } = await publicClient().auth.signInWithPassword({ email: account.email, password: account.password })
  assert.deepEqual({ status: error?.status, code: error?.code }, { status: 400, code: 'captcha_failed' })
})

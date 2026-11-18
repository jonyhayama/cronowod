import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import {
  type Account,
  accessTokenOf,
  addMember,
  anonymousSessionOf,
  callAdminUsers,
  createAccount,
  createGym,
  deleteTestData,
  deleteUsers,
  failureOf,
  serviceClient,
  signIn,
  uniqueEmail
} from './local-stack.ts'

const TEMPORARY_PASSWORD_PATTERN = /^[a-hjkmnp-z2-9]{4}(-[a-hjkmnp-z2-9]{4}){3}$/

const service = serviceClient()

let gymId: string
let otherGymId: string
let admin: Account
let coach: Account
let otherGymAdmin: Account
let sharedCoach: Account
let adminToken: string
let coachToken: string
let otherGymAdminToken: string
let outsiderToken: string
let tvUserId: string
let tvToken: string

before(async () => {
  gymId = await createGym(service, 'Box')
  otherGymId = await createGym(service, 'Other Box')
  admin = await createAccount(service, 'admin')
  coach = await createAccount(service, 'coach')
  otherGymAdmin = await createAccount(service, 'other-gym-admin')
  sharedCoach = await createAccount(service, 'shared-coach')
  const outsider = await createAccount(service, 'outsider')
  await addMember(service, gymId, admin, 'admin', 'Admin')
  await addMember(service, gymId, coach, 'coach', 'Coach')
  await addMember(service, gymId, sharedCoach, 'coach', 'Shared Coach')
  await addMember(service, otherGymId, otherGymAdmin, 'admin', 'Other Gym Admin')
  await addMember(service, otherGymId, sharedCoach, 'coach', 'Shared Coach')
  adminToken = await accessTokenOf(admin)
  coachToken = await accessTokenOf(coach)
  otherGymAdminToken = await accessTokenOf(otherGymAdmin)
  outsiderToken = await accessTokenOf(outsider)
  const tvSession = await anonymousSessionOf()
  tvUserId = tvSession.user.id
  tvToken = tvSession.access_token
})

after(async () => {
  await deleteUsers(service, [tvUserId])
  await deleteTestData(service, [gymId, otherGymId])
})

const addCoachToGym = async (label: string) => {
  const account = await createAccount(service, label)
  await addMember(service, gymId, account, 'coach', label)
  return account
}

const membershipsOf = async (userId: string) => {
  const { data, error } = await service.from('members').select('gym_id, role, display_name').eq('user_id', userId).order('gym_id')
  if (error) throw error
  return data
}

const mustChangePasswordAfterSignIn = async (email: string, password: string) => {
  const { session, error } = await signIn(email, password)
  if (error || !session) throw error ?? new Error('no session')
  return session.user.app_metadata.must_change_password
}

test('rejects a request that carries no signed-in user', async () => {
  assert.deepEqual(failureOf(await callAdminUsers(null, { action: 'list_members', gym_id: gymId })), { status: 401, code: 'UNUSABLE_CREDENTIAL' })
})

test('rejects a token that is not a valid JWT', async () => {
  const response = await callAdminUsers('not-a-jwt', { action: 'list_members', gym_id: gymId })
  assert.equal(response.status, 401)
})

test('rejects an anonymous user, such as a TV', async () => {
  assert.deepEqual(failureOf(await callAdminUsers(tvToken, { action: 'list_members', gym_id: gymId })), { status: 403, code: 'anonymous_caller' })
})

test('rejects an unknown action', async () => {
  assert.deepEqual(failureOf(await callAdminUsers(adminToken, { action: 'grant_superpowers', gym_id: gymId })), { status: 400, code: 'invalid_request' })
})

test('rejects a body that is not a JSON object', async () => {
  assert.deepEqual(failureOf(await callAdminUsers(adminToken, '["list_members"]')), { status: 400, code: 'invalid_request' })
})

test('rejects a gym id that is not a uuid', async () => {
  assert.deepEqual(failureOf(await callAdminUsers(adminToken, { action: 'list_members', gym_id: 'box' })), { status: 400, code: 'invalid_request' })
})

test('an admin lists the members of their gym with their emails', async () => {
  const response = await callAdminUsers(adminToken, { action: 'list_members', gym_id: gymId })
  assert.deepEqual(response, {
    status: 200,
    body: {
      members: [
        { user_id: admin.id, display_name: 'Admin', role: 'admin', email: admin.email },
        { user_id: coach.id, display_name: 'Coach', role: 'coach', email: coach.email },
        { user_id: sharedCoach.id, display_name: 'Shared Coach', role: 'coach', email: sharedCoach.email }
      ]
    }
  })
})

test('a coach cannot list the members of their gym', async () => {
  assert.deepEqual(failureOf(await callAdminUsers(coachToken, { action: 'list_members', gym_id: gymId })), { status: 403, code: 'not_gym_admin' })
})

test('an admin of another gym cannot list this gym\'s members', async () => {
  assert.deepEqual(failureOf(await callAdminUsers(otherGymAdminToken, { action: 'list_members', gym_id: gymId })), { status: 403, code: 'not_gym_admin' })
})

test('a signed-in user with no membership cannot add a coach', async () => {
  const body = { action: 'create_coach', gym_id: gymId, email: uniqueEmail('intruder'), display_name: 'Intruder', role: 'admin' }
  assert.deepEqual(failureOf(await callAdminUsers(outsiderToken, body)), { status: 403, code: 'not_gym_admin' })
})

test('an admin adds a coach who signs in with a temporary password they must change', async () => {
  const email = uniqueEmail('new-coach')
  const response = await callAdminUsers(adminToken, { action: 'create_coach', gym_id: gymId, email: ` ${email.toUpperCase()} `, display_name: ' New Coach ', role: 'coach' })

  assert.equal(response.status, 200)
  const { user_id: userId, temporary_password: temporaryPassword } = response.body
  assert.match(String(temporaryPassword), TEMPORARY_PASSWORD_PATTERN)
  assert.deepEqual(await membershipsOf(String(userId)), [{ gym_id: gymId, role: 'coach', display_name: 'New Coach' }])
  assert.equal(await mustChangePasswordAfterSignIn(email, String(temporaryPassword)), true)
})

test('adding someone who already has an account only adds the membership and keeps their password', async () => {
  const existing = await addCoachToGym('existing-coach')
  const response = await callAdminUsers(otherGymAdminToken, { action: 'create_coach', gym_id: otherGymId, email: existing.email, display_name: 'Borrowed Coach', role: 'coach' })

  assert.deepEqual(response, { status: 200, body: { user_id: existing.id, temporary_password: null } })
  assert.equal((await membershipsOf(existing.id)).length, 2)
  assert.equal(await mustChangePasswordAfterSignIn(existing.email, existing.password), undefined)
})

test('adding someone who is already a member of the gym is rejected', async () => {
  const body = { action: 'create_coach', gym_id: gymId, email: coach.email, display_name: 'Coach Again', role: 'admin' }
  assert.deepEqual(failureOf(await callAdminUsers(adminToken, body)), { status: 409, code: 'already_member' })
  assert.deepEqual((await membershipsOf(coach.id)).find(membership => membership.gym_id === gymId), { gym_id: gymId, role: 'coach', display_name: 'Coach' })
})

test('a coach cannot add a coach', async () => {
  const body = { action: 'create_coach', gym_id: gymId, email: uniqueEmail('friend'), display_name: 'Friend', role: 'coach' }
  assert.deepEqual(failureOf(await callAdminUsers(coachToken, body)), { status: 403, code: 'not_gym_admin' })
})

test('adding a coach with an invalid email or role is rejected', async () => {
  const body = { action: 'create_coach', gym_id: gymId, display_name: 'Someone' }
  assert.deepEqual(failureOf(await callAdminUsers(adminToken, { ...body, email: 'not-an-email', role: 'coach' })), { status: 400, code: 'invalid_request' })
  assert.deepEqual(failureOf(await callAdminUsers(adminToken, { ...body, email: uniqueEmail('someone'), role: 'owner' })), { status: 400, code: 'invalid_request' })
})

test('an admin resets a coach\'s password to a new temporary one the coach must change', async () => {
  const target = await addCoachToGym('reset-coach')
  const response = await callAdminUsers(adminToken, { action: 'reset_password', gym_id: gymId, user_id: target.id })

  assert.equal(response.status, 200)
  const temporaryPassword = String(response.body.temporary_password)
  assert.match(temporaryPassword, TEMPORARY_PASSWORD_PATTERN)
  assert.equal((await signIn(target.email, target.password)).error?.code, 'invalid_credentials')
  assert.equal(await mustChangePasswordAfterSignIn(target.email, temporaryPassword), true)
})

test('an admin cannot reset the password of someone outside their gym', async () => {
  const body = { action: 'reset_password', gym_id: gymId, user_id: otherGymAdmin.id }
  assert.deepEqual(failureOf(await callAdminUsers(adminToken, body)), { status: 404, code: 'not_gym_member' })
})

test('an admin cannot reset the password of a member who also belongs to a gym they do not administer', async () => {
  const body = { action: 'reset_password', gym_id: gymId, user_id: sharedCoach.id }
  assert.deepEqual(failureOf(await callAdminUsers(adminToken, body)), { status: 403, code: 'other_gym_member' })
})

test('a coach cannot reset another member\'s password', async () => {
  const body = { action: 'reset_password', gym_id: gymId, user_id: admin.id }
  assert.deepEqual(failureOf(await callAdminUsers(coachToken, body)), { status: 403, code: 'not_gym_admin' })
})

test('an admin removes a coach and deletes their account when it was their only gym', async () => {
  const target = await addCoachToGym('removed-coach')
  const response = await callAdminUsers(adminToken, { action: 'remove_member', gym_id: gymId, user_id: target.id })

  assert.deepEqual(response, { status: 200, body: { account_deleted: true } })
  assert.equal((await service.auth.admin.getUserById(target.id)).error?.code, 'user_not_found')
})

test('removing a member of two gyms keeps their account and their other membership', async () => {
  const target = await addCoachToGym('two-gym-coach')
  await addMember(service, otherGymId, target, 'coach', 'Two Gym Coach')
  const response = await callAdminUsers(adminToken, { action: 'remove_member', gym_id: gymId, user_id: target.id })

  assert.deepEqual(response, { status: 200, body: { account_deleted: false } })
  assert.deepEqual(await membershipsOf(target.id), [{ gym_id: otherGymId, role: 'coach', display_name: 'Two Gym Coach' }])
})

test('an admin cannot remove themselves', async () => {
  const body = { action: 'remove_member', gym_id: gymId, user_id: admin.id }
  assert.deepEqual(failureOf(await callAdminUsers(adminToken, body)), { status: 409, code: 'CWM01' })
  assert.equal((await membershipsOf(admin.id)).length, 1)
})

test('removing someone who is not a member of the gym is rejected', async () => {
  const body = { action: 'remove_member', gym_id: gymId, user_id: otherGymAdmin.id }
  assert.deepEqual(failureOf(await callAdminUsers(adminToken, body)), { status: 404, code: 'not_gym_member' })
})

test('a coach cannot remove a member', async () => {
  const body = { action: 'remove_member', gym_id: gymId, user_id: sharedCoach.id }
  assert.deepEqual(failureOf(await callAdminUsers(coachToken, body)), { status: 403, code: 'not_gym_admin' })
  assert.equal((await membershipsOf(sharedCoach.id)).length, 2)
})

test('a user sets their own password and clears the must-change flag', async () => {
  const target = await addCoachToGym('password-coach')
  const reset = await callAdminUsers(adminToken, { action: 'reset_password', gym_id: gymId, user_id: target.id })
  const temporaryToken = await accessTokenOf({ ...target, password: String(reset.body.temporary_password) })
  const newPassword = 'a-password-of-my-own'

  assert.deepEqual(await callAdminUsers(temporaryToken, { action: 'set_own_password', password: newPassword }), { status: 200, body: {} })
  assert.equal(await mustChangePasswordAfterSignIn(target.email, newPassword), false)
})

test('a user without any gym sets their own password', async () => {
  const loner = await createAccount(service, 'loner')
  const response = await callAdminUsers(await accessTokenOf(loner), { action: 'set_own_password', password: 'loner-new-password' })
  assert.deepEqual(response, { status: 200, body: {} })
})

test('rejects a new password shorter than the minimum length', async () => {
  const response = await callAdminUsers(coachToken, { action: 'set_own_password', password: 'short12' })
  assert.deepEqual(failureOf(response), { status: 400, code: 'weak_password' })
  assert.equal((await signIn(coach.email, coach.password)).error, null)
})

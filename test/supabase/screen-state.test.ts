import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { addMember, createAccount, createGym, deleteTestData, serviceClient, signIn } from './local-stack.ts'
import { SCREEN_STATE_CASES } from '../shared/screen-state-cases.ts'
import { invalidScreenStateFieldsOf } from '../../shared/utils/screen-state-validation.ts'
import type { SupabaseClient } from '@supabase/supabase-js'

const service = serviceClient()

const IDLE_STATE = { workoutId: null, workout: null, timer: null, status: 'idle' }
const PAUSED_STATE = { ...IDLE_STATE, timer: { type: 'countdown', durationSeconds: 60 }, status: 'paused', pausedElapsedMs: 0 }

let gymId = ''
let screenId = ''
let coach: SupabaseClient

const pairScreen = async (deviceUserId: string) => {
  const { data, error } = await service.from('screens').insert({ gym_id: gymId, device_user_id: deviceUserId, name: 'TV' }).select('id').single()
  if (error) throw error
  return data.id
}

const readUpdatedAt = async () => {
  const { data, error } = await coach.from('screens').select('updated_at').eq('id', screenId).single()
  if (error) throw error
  return data.updated_at as string
}

const writeIfUnchangedSince = (updatedAt: string, state: unknown) =>
  coach.from('screens').update({ state }).eq('id', screenId).eq('updated_at', updatedAt).select('state')

before(async () => {
  gymId = await createGym(service, 'Screen State Box')
  const [coachAccount, deviceAccount] = await Promise.all([createAccount(service, 'coach'), createAccount(service, 'device')])
  await addMember(service, gymId, coachAccount, 'coach', 'Coach')
  screenId = await pairScreen(deviceAccount.id)
  coach = (await signIn(coachAccount.email, coachAccount.password)).client
})

after(() => deleteTestData(service, [gymId]))

for (const { name, state } of SCREEN_STATE_CASES) {
  test(`the database and the shared validator agree on ${name}`, async () => {
    const { error } = await coach.from('screens').update({ state: state as never }).eq('id', screenId)

    assert.equal(error === null, invalidScreenStateFieldsOf(state).length === 0)
  })
}

test('a coach\'s write that names the updated_at they last read changes the screen', async () => {
  const { data, error } = await writeIfUnchangedSince(await readUpdatedAt(), PAUSED_STATE)

  assert.deepEqual({ data, error }, { data: [{ state: PAUSED_STATE }], error: null })
})

test('a coach\'s write that names an updated_at someone else replaced changes nothing', async () => {
  const seen = await readUpdatedAt()
  await writeIfUnchangedSince(seen, IDLE_STATE)
  const { data, error } = await writeIfUnchangedSince(seen, PAUSED_STATE)

  assert.deepEqual({ data, error }, { data: [], error: null })
})

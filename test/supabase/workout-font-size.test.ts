import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { addMember, createAccount, createGym, deleteTestData, serviceClient, signIn } from './local-stack.ts'
import { WORKOUT_FONT_SIZE_CASES } from '../shared/workout-font-size-cases.ts'
import { isWorkoutFontSizeChoice } from '../../shared/utils/workout-font-size.ts'
import type { SupabaseClient } from '@supabase/supabase-js'

const service = serviceClient()

const TIMER = { type: 'for_time' }

let gymId = ''
let coach: SupabaseClient

before(async () => {
  gymId = await createGym(service, 'Workout Font Size Box')
  const account = await createAccount(service, 'coach')
  await addMember(service, gymId, account, 'coach', 'Coach')
  coach = (await signIn(account.email, account.password)).client
})

after(() => deleteTestData(service, [gymId]))

for (const { name, fontSize } of WORKOUT_FONT_SIZE_CASES) {
  test(`the database and the shared validator agree on ${name}`, async () => {
    const { error } = await coach.from('workouts').insert({ gym_id: gymId, title: name, timer: TIMER, font_size: fontSize })

    assert.equal(error === null, isWorkoutFontSizeChoice(fontSize))
  })
}

test('a coach chooses a text size for a workout over the API and sets it back to fitting by itself', async () => {
  const { data: created, error } = await coach.from('workouts').insert({ gym_id: gymId, title: 'Fran', timer: TIMER }).select('id, font_size').single()
  if (error) throw error
  const chosen = await coach.from('workouts').update({ font_size: 6.5 }).eq('id', created.id).select('font_size').single()
  const fitted = await coach.from('workouts').update({ font_size: null }).eq('id', created.id).select('font_size').single()

  assert.deepEqual([created.font_size, chosen.data, fitted.data], [null, { font_size: 6.5 }, { font_size: null }])
})

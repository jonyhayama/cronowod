import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { addMember, createAccount, createGym, deleteTestData, serviceClient, signIn } from './local-stack.ts'
import type { SupabaseClient } from '@supabase/supabase-js'

const service = serviceClient()

const TIMER = { type: 'for_time' }

let gymId = ''
let coach: SupabaseClient

before(async () => {
  gymId = await createGym(service, 'Workout Schedule Box')
  const account = await createAccount(service, 'coach')
  await addMember(service, gymId, account, 'coach', 'Coach')
  coach = (await signIn(account.email, account.password)).client
})

after(() => deleteTestData(service, [gymId]))

test('a coach plans a workout for a day over the API, moves it to another day and takes the date off', async () => {
  const { data: created, error } = await coach.from('workouts').insert({ gym_id: gymId, title: 'Fran', timer: TIMER, scheduled_on: '2026-11-24' }).select('id, scheduled_on').single()
  if (error) throw error
  const moved = await coach.from('workouts').update({ scheduled_on: '2026-11-30' }).eq('id', created.id).select('scheduled_on').single()
  const undated = await coach.from('workouts').update({ scheduled_on: null }).eq('id', created.id).select('scheduled_on').single()

  assert.deepEqual([created.scheduled_on, moved.data, undated.data], ['2026-11-24', { scheduled_on: '2026-11-30' }, { scheduled_on: null }])
})

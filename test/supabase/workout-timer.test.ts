import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { addMember, createAccount, createGym, deleteTestData, serviceClient, signIn } from './local-stack.ts'
import { TIMER_CONFIG_CASES } from '../shared/timer-config-cases.ts'
import { timerConfigErrorsOf } from '../../shared/utils/timer-validation.ts'
import type { SupabaseClient } from '@supabase/supabase-js'

const service = serviceClient()

let gymId = ''
let coach: SupabaseClient

before(async () => {
  gymId = await createGym(service, 'Workout Timer Box')
  const account = await createAccount(service, 'coach')
  await addMember(service, gymId, account, 'coach', 'Coach')
  coach = (await signIn(account.email, account.password)).client
})

after(() => deleteTestData(service, [gymId]))

for (const { name, config } of TIMER_CONFIG_CASES) {
  test(`the database and the shared validator agree on ${name}`, async () => {
    const { error } = await coach.from('workouts').insert({ gym_id: gymId, title: name, timer: config as never })

    assert.equal(error === null, timerConfigErrorsOf(config).length === 0)
  })
}

import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { addMember, createAccount, createGym, deleteTestData, serviceClient, signIn } from './local-stack.ts'
import { WORKOUT_LINE_HEIGHT_CASES } from '../shared/workout-line-height-cases.ts'
import { WORKOUT_PANEL_WIDTH_CASES } from '../shared/workout-panel-width-cases.ts'
import { isWorkoutLineHeightChoice } from '../../shared/utils/workout-line-height.ts'
import { isWorkoutPanelWidthChoice } from '../../shared/utils/workout-panel-width.ts'
import type { SupabaseClient } from '@supabase/supabase-js'

const service = serviceClient()

const TIMER = { type: 'for_time' }
const SETTINGS = 'show_title, line_height, panel_width'

let gymId = ''
let coach: SupabaseClient

before(async () => {
  gymId = await createGym(service, 'Workout Panel Settings Box')
  const account = await createAccount(service, 'coach')
  await addMember(service, gymId, account, 'coach', 'Coach')
  coach = (await signIn(account.email, account.password)).client
})

after(() => deleteTestData(service, [gymId]))

for (const { name, lineHeight } of WORKOUT_LINE_HEIGHT_CASES) {
  test(`the database and the shared validator agree on ${name}`, async () => {
    const { error } = await coach.from('workouts').insert({ gym_id: gymId, title: name, timer: TIMER, line_height: lineHeight })

    assert.equal(error === null, isWorkoutLineHeightChoice(lineHeight))
  })
}

for (const { name, panelWidth } of WORKOUT_PANEL_WIDTH_CASES) {
  test(`the database and the shared validator agree on ${name}`, async () => {
    const { error } = await coach.from('workouts').insert({ gym_id: gymId, title: name, timer: TIMER, panel_width: panelWidth })

    assert.equal(error === null, isWorkoutPanelWidthChoice(panelWidth))
  })
}

test('a coach hides a workout title, spaces its lines and widens its panel over the API, and sets them back to the defaults', async () => {
  const { data, error } = await coach.from('workouts').insert({ gym_id: gymId, title: 'Fran', timer: TIMER }).select(`id, ${SETTINGS}`).single()
  if (error) throw error
  const { id, ...created } = data
  const chosen = await coach.from('workouts').update({ show_title: false, line_height: 1.7, panel_width: 55 }).eq('id', id).select(SETTINGS).single()
  const defaults = await coach.from('workouts').update({ show_title: true, line_height: null, panel_width: null }).eq('id', id).select(SETTINGS).single()

  assert.deepEqual(
    [created, chosen.data, defaults.data],
    [
      { show_title: true, line_height: null, panel_width: null },
      { show_title: false, line_height: 1.7, panel_width: 55 },
      { show_title: true, line_height: null, panel_width: null }
    ]
  )
})

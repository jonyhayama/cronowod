import assert from 'node:assert/strict'
import { test } from 'node:test'
import { SCREEN_STATE_CASES } from './screen-state-cases.ts'
import { invalidScreenStateFieldsOf } from '../../shared/utils/screen-state-validation.ts'

const EMOM_TIMER = { type: 'emom', rounds: 10, intervalSeconds: 60 }

for (const { name, state, valid } of SCREEN_STATE_CASES) {
  test(`${valid ? 'accepts' : 'rejects'} ${name}`, () => {
    assert.equal(invalidScreenStateFieldsOf(state).length === 0, valid)
  })
}

test('reports a state that is not an object on the state itself', () => {
  assert.deepEqual(invalidScreenStateFieldsOf(null), ['state'])
})

test('reports an unknown status on the status field alone', () => {
  assert.deepEqual(invalidScreenStateFieldsOf({ status: 'finished' }), ['status'])
})

test('reports every missing field of a running screen at once', () => {
  assert.deepEqual(invalidScreenStateFieldsOf({ status: 'running' }), ['startsAt', 'pausedElapsedMs', 'timer', 'workoutId', 'workout'])
})

test('reports a paused screen without a timer on the timer field', () => {
  assert.deepEqual(
    invalidScreenStateFieldsOf({ workoutId: null, workout: null, timer: null, status: 'paused', pausedElapsedMs: 0 }),
    ['timer']
  )
})

test('reports a start time that is not a calendar date on the start time field', () => {
  assert.deepEqual(
    invalidScreenStateFieldsOf({ workoutId: null, workout: null, timer: EMOM_TIMER, status: 'running', startsAt: '2026-04-31T19:00:00Z', pausedElapsedMs: 0 }),
    ['startsAt']
  )
})

test('reports a text size out of range on the workout field', () => {
  assert.deepEqual(
    invalidScreenStateFieldsOf({ workoutId: null, workout: { title: 'Fran', description: '', fontSize: 20 }, timer: EMOM_TIMER, status: 'idle' }),
    ['workout']
  )
})

test('reports a panel width out of range on the workout field', () => {
  assert.deepEqual(
    invalidScreenStateFieldsOf({ workoutId: null, workout: { title: 'Fran', description: '', panelWidth: 60 }, timer: EMOM_TIMER, status: 'idle' }),
    ['workout']
  )
})

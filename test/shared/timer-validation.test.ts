import assert from 'node:assert/strict'
import { test } from 'node:test'
import { TIMER_CONFIG_CASES } from './timer-config-cases.ts'
import { MAX_TIMER_ROUNDS, MAX_TIMER_SECONDS, timerConfigErrorsOf, timerFieldsOf } from '../../shared/utils/timer-validation.ts'

for (const { name, config, valid } of TIMER_CONFIG_CASES) {
  test(`${valid ? 'accepts' : 'rejects'} ${name}`, () => {
    assert.equal(timerConfigErrorsOf(config).length === 0, valid)
  })
}

test('reports an unknown type on the type field', () => {
  assert.deepEqual(timerConfigErrorsOf({ type: 'stopwatch' }), [{ field: 'type', problem: 'unknown_type' }])
})

test('reports a missing duration as not a whole number', () => {
  assert.deepEqual(timerConfigErrorsOf({ type: 'amrap' }), [{ field: 'durationSeconds', problem: 'not_whole_number' }])
})

test('reports a zero duration as too small', () => {
  assert.deepEqual(timerConfigErrorsOf({ type: 'countdown', durationSeconds: 0 }), [{ field: 'durationSeconds', problem: 'too_small' }])
})

test('reports a duration over the maximum as too large', () => {
  assert.deepEqual(
    timerConfigErrorsOf({ type: 'countdown', durationSeconds: MAX_TIMER_SECONDS + 1 }),
    [{ field: 'durationSeconds', problem: 'too_large' }]
  )
})

test('reports a zero cap on the cap field', () => {
  assert.deepEqual(timerConfigErrorsOf({ type: 'for_time', capSeconds: 0 }), [{ field: 'capSeconds', problem: 'too_small' }])
})

test('reports every invalid field of a tabata timer at once', () => {
  assert.deepEqual(
    timerConfigErrorsOf({ type: 'tabata', rounds: MAX_TIMER_ROUNDS + 1, workSeconds: 0, restSeconds: 10 }),
    [
      { field: 'rounds', problem: 'too_large' },
      { field: 'workSeconds', problem: 'too_small' }
    ]
  )
})

test('limits rounds to 99 and durations to 4 hours', () => {
  assert.deepEqual([MAX_TIMER_ROUNDS, MAX_TIMER_SECONDS], [99, 14_400])
})

test('lists the fields each timer type takes, in the order a form shows them', () => {
  assert.deepEqual(
    [timerFieldsOf('for_time'), timerFieldsOf('amrap'), timerFieldsOf('emom'), timerFieldsOf('tabata'), timerFieldsOf('countdown')],
    [['capSeconds'], ['durationSeconds'], ['rounds', 'intervalSeconds'], ['rounds', 'workSeconds', 'restSeconds'], ['durationSeconds']]
  )
})

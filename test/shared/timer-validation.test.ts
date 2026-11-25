import assert from 'node:assert/strict'
import { test } from 'node:test'
import { TIMER_CONFIG_CASES } from './timer-config-cases.ts'
import { MAX_TIMER_NAME_LENGTH, MAX_TIMER_ROUNDS, MAX_TIMER_SECONDS, timerConfigErrorsOf, timerFieldsOf } from '../../shared/utils/timer-validation.ts'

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
  assert.deepEqual(timerConfigErrorsOf({ type: 'amrap', durationSeconds: 0 }), [{ field: 'durationSeconds', problem: 'too_small' }])
})

test('reports a duration over the maximum as too large', () => {
  assert.deepEqual(
    timerConfigErrorsOf({ type: 'amrap', durationSeconds: MAX_TIMER_SECONDS + 1 }),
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

test('reports a name that is not text on the name field', () => {
  assert.deepEqual(timerConfigErrorsOf({ type: 'for_time', name: 5 }), [{ field: 'name', problem: 'not_text' }])
})

test('reports an empty or all-space name as blank', () => {
  assert.deepEqual(
    [timerConfigErrorsOf({ type: 'for_time', name: '' }), timerConfigErrorsOf({ type: 'for_time', name: '  ' })],
    [[{ field: 'name', problem: 'blank' }], [{ field: 'name', problem: 'blank' }]]
  )
})

test('reports a name with spaces around it as untrimmed', () => {
  assert.deepEqual(timerConfigErrorsOf({ type: 'for_time', name: ' On/Off' }), [{ field: 'name', problem: 'untrimmed' }])
})

test('reports a name over the maximum as too long', () => {
  assert.deepEqual(
    timerConfigErrorsOf({ type: 'for_time', name: 'A'.repeat(MAX_TIMER_NAME_LENGTH + 1) }),
    [{ field: 'name', problem: 'too_long' }]
  )
})

test('reports an invalid name before the invalid fields of its type', () => {
  assert.deepEqual(
    timerConfigErrorsOf({ type: 'amrap', durationSeconds: 0, name: '' }),
    [
      { field: 'name', problem: 'blank' },
      { field: 'durationSeconds', problem: 'too_small' }
    ]
  )
})

test('limits rounds to 99 and durations to 4 hours', () => {
  assert.deepEqual([MAX_TIMER_ROUNDS, MAX_TIMER_SECONDS], [99, 14_400])
})

test('limits a name to 20 characters', () => {
  assert.equal(MAX_TIMER_NAME_LENGTH, 20)
})

test('lists the fields each timer type takes, in the order a form shows them', () => {
  assert.deepEqual(
    [timerFieldsOf('for_time'), timerFieldsOf('amrap'), timerFieldsOf('emom'), timerFieldsOf('tabata')],
    [['capSeconds'], ['durationSeconds'], ['rounds', 'intervalSeconds'], ['rounds', 'workSeconds', 'restSeconds']]
  )
})

import assert from 'node:assert/strict'
import { test } from 'node:test'
import { timerSummaryOf, tvTimerSummaryOf } from '../../app/utils/timer-summary.ts'

test('summarises an emom as its rounds times its interval', () => {
  assert.equal(timerSummaryOf({ type: 'emom', rounds: 10, intervalSeconds: 60 }), 'EMOM · 10 x 1 min')
})

test('summarises a tabata as its rounds times its work and rest', () => {
  assert.equal(timerSummaryOf({ type: 'tabata', rounds: 8, workSeconds: 20, restSeconds: 10 }), 'Tabata · 8 x 0:20 / 0:10')
})

test('summarises an amrap as its duration', () => {
  assert.equal(timerSummaryOf({ type: 'amrap', durationSeconds: 1_200 }), 'AMRAP · 20 min')
})

test('summarises a for time with its cap', () => {
  assert.equal(timerSummaryOf({ type: 'for_time', capSeconds: 600 }), 'For Time · Cap 10 min')
})

test('summarises a for time without a cap as its name alone', () => {
  assert.equal(timerSummaryOf({ type: 'for_time' }), 'For Time')
})

test('writes a duration that is not a whole number of minutes as minutes and seconds', () => {
  assert.equal(timerSummaryOf({ type: 'emom', rounds: 10, intervalSeconds: 90 }), 'EMOM · 10 x 1:30')
  assert.equal(timerSummaryOf({ type: 'for_time', capSeconds: 605 }), 'For Time · Cap 10:05')
})

test('writes a duration under a minute as minutes and seconds', () => {
  assert.equal(timerSummaryOf({ type: 'emom', rounds: 5, intervalSeconds: 45 }), 'EMOM · 5 x 0:45')
})

test('writes the tv summary in capitals but keeps the rounds x lowercase', () => {
  assert.equal(tvTimerSummaryOf({ type: 'emom', rounds: 10, intervalSeconds: 60 }), 'EMOM · 10 x 1 MIN')
  assert.equal(tvTimerSummaryOf({ type: 'tabata', rounds: 8, workSeconds: 20, restSeconds: 10 }), 'TABATA · 8 x 0:20 / 0:10')
})

test('writes the tv summary of a timer without rounds all in capitals', () => {
  assert.equal(tvTimerSummaryOf({ type: 'for_time', capSeconds: 600 }), 'FOR TIME · CAP 10 MIN')
})

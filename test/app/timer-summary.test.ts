import assert from 'node:assert/strict'
import { test } from 'node:test'
import { timerSummaryOf, timerSummaryWithoutRoundsOf } from '../../app/utils/timer-summary.ts'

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

test('summarises a named timer with its name in place of its type', () => {
  assert.equal(timerSummaryOf({ type: 'tabata', name: 'On/Off', rounds: 5, workSeconds: 60, restSeconds: 60 }), 'On/Off · 5 x 1 min / 1 min')
  assert.equal(timerSummaryOf({ type: 'amrap', name: 'Cindy', durationSeconds: 1_200 }), 'Cindy · 20 min')
})

test('summarises a named for time without a cap as its name alone', () => {
  assert.equal(timerSummaryOf({ type: 'for_time', name: 'Aquecimento' }), 'Aquecimento')
})

test('leaves the rounds out of an emom summary', () => {
  assert.equal(timerSummaryWithoutRoundsOf({ type: 'emom', rounds: 10, intervalSeconds: 60 }), 'EMOM · 1 min')
})

test('leaves the rounds out of a tabata summary', () => {
  assert.equal(timerSummaryWithoutRoundsOf({ type: 'tabata', rounds: 8, workSeconds: 20, restSeconds: 10 }), 'Tabata · 0:20 / 0:10')
})

test('leaves the rounds out of a named tabata summary', () => {
  assert.equal(timerSummaryWithoutRoundsOf({ type: 'tabata', name: 'On/Off', rounds: 5, workSeconds: 60, restSeconds: 60 }), 'On/Off · 1 min / 1 min')
})

test('keeps the duration of an amrap summary without rounds', () => {
  assert.equal(timerSummaryWithoutRoundsOf({ type: 'amrap', durationSeconds: 1200 }), 'AMRAP · 20 min')
})

test('keeps the cap of a for time summary without rounds', () => {
  assert.equal(timerSummaryWithoutRoundsOf({ type: 'for_time', capSeconds: 600 }), 'For Time · Cap 10 min')
  assert.equal(timerSummaryWithoutRoundsOf({ type: 'for_time' }), 'For Time')
})

import assert from 'node:assert/strict'
import { test } from 'node:test'
import { timerSummaryOf } from '../../app/utils/timer-summary.ts'

test('summarises an emom as its rounds times its interval', () => {
  assert.equal(timerSummaryOf({ type: 'emom', rounds: 10, intervalSeconds: 60 }), 'EMOM · 10 × 1:00')
})

test('summarises a tabata as its rounds times its work and rest', () => {
  assert.equal(timerSummaryOf({ type: 'tabata', rounds: 8, workSeconds: 20, restSeconds: 10 }), 'Tabata · 8 × 0:20 / 0:10')
})

test('summarises an amrap as its duration', () => {
  assert.equal(timerSummaryOf({ type: 'amrap', durationSeconds: 1_200 }), 'AMRAP · 20:00')
})

test('summarises a countdown as its duration', () => {
  assert.equal(timerSummaryOf({ type: 'countdown', durationSeconds: 300 }), 'Contagem regressiva · 5:00')
})

test('summarises a for time with its cap', () => {
  assert.equal(timerSummaryOf({ type: 'for_time', capSeconds: 600 }), 'For Time · limite 10:00')
})

test('summarises a for time without a cap as its name alone', () => {
  assert.equal(timerSummaryOf({ type: 'for_time' }), 'For Time')
})

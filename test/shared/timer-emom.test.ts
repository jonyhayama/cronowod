import assert from 'node:assert/strict'
import { test } from 'node:test'
import { timerDisplayOf } from '../../shared/utils/timer-display.ts'
import { pauseTimer, resetTimer, resumeTimer } from '../../shared/utils/timer-state.ts'
import { GO_MS, readingsAfter, started } from './timer-fixtures.ts'
import type { EmomTimer } from '../../shared/utils/timer-config.ts'

const emom: EmomTimer = { type: 'emom', rounds: 3, intervalSeconds: 60 }

const pausedInRound2With15000msLeft = pauseTimer(started, GO_MS + 105_000)
const RESUMED_MS = GO_MS + 600_000

test('shows the first round and a full interval while idle', () => {
  assert.deepEqual(timerDisplayOf(emom, resetTimer(), GO_MS), {
    phase: 'idle',
    round: 1,
    totalRounds: 3,
    seconds: 60,
    secondsLeft: 60,
    counting: 'down',
    paused: false,
    finished: false
  })
})

test('shows the first round coming up during the lead-in', () => {
  assert.deepEqual(timerDisplayOf(emom, started, GO_MS - 3_000), {
    phase: 'lead_in',
    round: 1,
    totalRounds: 3,
    seconds: 3,
    secondsLeft: 3,
    counting: 'down',
    paused: false,
    finished: false
  })
})

test('counts each interval down and starts the next round at the instant an interval ends', () => {
  assert.deepEqual(readingsAfter(emom, started, GO_MS, [0, 999, 1_000, 57_000, 59_999, 60_000, 60_999, 119_999, 120_000]), [
    ['work', 1, 60],
    ['work', 1, 60],
    ['work', 1, 59],
    ['work', 1, 3],
    ['work', 1, 1],
    ['work', 2, 60],
    ['work', 2, 60],
    ['work', 2, 1],
    ['work', 3, 60]
  ])
})

test('finishes on the last round at zero at the instant the last interval ends', () => {
  assert.deepEqual(readingsAfter(emom, started, GO_MS, [179_999]), [['work', 3, 1]])
  assert.deepEqual(timerDisplayOf(emom, started, GO_MS + 180_000), {
    phase: 'finished',
    round: 3,
    totalRounds: 3,
    seconds: 0,
    secondsLeft: 0,
    counting: 'down',
    paused: false,
    finished: true
  })
})

test('freezes the round and the time left in it while paused', () => {
  assert.deepEqual(timerDisplayOf(emom, pausedInRound2With15000msLeft, RESUMED_MS), {
    phase: 'work',
    round: 2,
    totalRounds: 3,
    seconds: 15,
    secondsLeft: 15,
    counting: 'down',
    paused: true,
    finished: false
  })
})

test('continues the paused round after resuming', () => {
  const resumed = resumeTimer(pausedInRound2With15000msLeft, RESUMED_MS, 0)
  assert.deepEqual(readingsAfter(emom, resumed, RESUMED_MS, [0, 14_999, 15_000, 75_000]), [
    ['work', 2, 15],
    ['work', 2, 1],
    ['work', 3, 60],
    ['finished', 3, 0]
  ])
})

test('shows the paused round coming up during a resume lead-in', () => {
  const resumed = resumeTimer(pausedInRound2With15000msLeft, RESUMED_MS, 3_000)
  assert.deepEqual(readingsAfter(emom, resumed, RESUMED_MS, [0, 3_000]), [
    ['lead_in', 2, 3],
    ['work', 2, 15]
  ])
})

import assert from 'node:assert/strict'
import { test } from 'node:test'
import { timerDisplayOf } from '../../shared/utils/timer-display.ts'
import { pauseTimer, resetTimer, resumeTimer } from '../../shared/utils/timer-state.ts'
import { GO_MS, readingsAfter, started } from './timer-fixtures.ts'
import type { AmrapTimer } from '../../shared/utils/timer-config.ts'

const amrap: AmrapTimer = { type: 'amrap', durationSeconds: 1_200 }

const pausedWith600000msLeft = pauseTimer(started, GO_MS + 600_000)
const RESUMED_MS = GO_MS + 900_000

test('shows the full duration while idle', () => {
  assert.deepEqual(timerDisplayOf(amrap, resetTimer(), GO_MS), {
    phase: 'idle',
    round: null,
    totalRounds: null,
    seconds: 1_200,
    secondsLeft: 1_200,
    counting: 'down',
    paused: false,
    finished: false
  })
})

test('counts the lead-in down before counting the full duration down at the instant it ends', () => {
  assert.deepEqual(readingsAfter(amrap, started, GO_MS, [-10_000, -3_000, -1, 0, 999, 1_000]), [
    ['lead_in', null, 10],
    ['lead_in', null, 3],
    ['lead_in', null, 1],
    ['work', null, 1_200],
    ['work', null, 1_200],
    ['work', null, 1_199]
  ])
})

test('reads 3, 2, 1 through the last seconds and finishes at zero at the instant the duration ends', () => {
  assert.deepEqual(readingsAfter(amrap, started, GO_MS, [1_196_999, 1_197_000, 1_198_000, 1_199_000, 1_199_999]), [
    ['work', null, 4],
    ['work', null, 3],
    ['work', null, 2],
    ['work', null, 1],
    ['work', null, 1]
  ])
  assert.deepEqual(timerDisplayOf(amrap, started, GO_MS + 1_200_000), {
    phase: 'finished',
    round: null,
    totalRounds: null,
    seconds: 0,
    secondsLeft: 0,
    counting: 'down',
    paused: false,
    finished: true
  })
})

test('freezes the time left while paused', () => {
  assert.deepEqual(timerDisplayOf(amrap, pausedWith600000msLeft, RESUMED_MS), {
    phase: 'work',
    round: null,
    totalRounds: null,
    seconds: 600,
    secondsLeft: 600,
    counting: 'down',
    paused: true,
    finished: false
  })
})

test('continues from the time left at the pause after resuming', () => {
  const resumed = resumeTimer(pausedWith600000msLeft, RESUMED_MS, 0)
  assert.deepEqual(readingsAfter(amrap, resumed, RESUMED_MS, [0, 1, 1_000, 600_000]), [
    ['work', null, 600],
    ['work', null, 600],
    ['work', null, 599],
    ['finished', null, 0]
  ])
})

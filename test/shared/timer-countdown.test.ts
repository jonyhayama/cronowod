import assert from 'node:assert/strict'
import { test } from 'node:test'
import { timerDisplayOf } from '../../shared/utils/timer-display.ts'
import { pauseTimer, resetTimer, resumeTimer } from '../../shared/utils/timer-state.ts'
import { GO_MS, LEAD_IN_MS, readingsAfter, started } from './timer-fixtures.ts'
import type { CountdownTimer } from '../../shared/utils/timer-config.ts'

const countdown: CountdownTimer = { type: 'countdown', durationSeconds: 90 }

const pausedWith59600msLeft = pauseTimer(started, GO_MS + 30_400)
const RESUMED_MS = GO_MS + 600_000

test('shows the full duration while idle', () => {
  assert.deepEqual(timerDisplayOf(countdown, resetTimer(), GO_MS), {
    phase: 'idle',
    round: null,
    totalRounds: null,
    seconds: 90,
    secondsLeft: 90,
    counting: 'down',
    paused: false,
    finished: false
  })
})

test('counts the lead-in down from its full length at the instant start is pressed', () => {
  assert.deepEqual(timerDisplayOf(countdown, started, GO_MS - LEAD_IN_MS), {
    phase: 'lead_in',
    round: null,
    totalRounds: null,
    seconds: 10,
    secondsLeft: 10,
    counting: 'down',
    paused: false,
    finished: false
  })
})

test('reads 3, 2, 1 through the last seconds of the lead-in and starts work at the instant it ends', () => {
  assert.deepEqual(readingsAfter(countdown, started, GO_MS, [-3_001, -3_000, -2_001, -2_000, -1_000, -1, 0]), [
    ['lead_in', null, 4],
    ['lead_in', null, 3],
    ['lead_in', null, 3],
    ['lead_in', null, 2],
    ['lead_in', null, 1],
    ['lead_in', null, 1],
    ['work', null, 90]
  ])
})

test('shows the full duration at the instant work starts', () => {
  assert.deepEqual(timerDisplayOf(countdown, started, GO_MS), {
    phase: 'work',
    round: null,
    totalRounds: null,
    seconds: 90,
    secondsLeft: 90,
    counting: 'down',
    paused: false,
    finished: false
  })
})

test('rounds the time left up, so each second reads until it has fully passed', () => {
  assert.deepEqual(readingsAfter(countdown, started, GO_MS, [1, 999, 1_000, 88_999, 89_000, 89_999]), [
    ['work', null, 90],
    ['work', null, 90],
    ['work', null, 89],
    ['work', null, 2],
    ['work', null, 1],
    ['work', null, 1]
  ])
})

test('finishes at zero at the instant the duration ends', () => {
  assert.deepEqual(timerDisplayOf(countdown, started, GO_MS + 90_000), {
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

test('stays finished at zero long after the duration ends', () => {
  assert.deepEqual(readingsAfter(countdown, started, GO_MS, [90_001, 3_600_000]), [
    ['finished', null, 0],
    ['finished', null, 0]
  ])
})

test('freezes the time left while paused', () => {
  assert.deepEqual(timerDisplayOf(countdown, pausedWith59600msLeft, RESUMED_MS), {
    phase: 'work',
    round: null,
    totalRounds: null,
    seconds: 60,
    secondsLeft: 60,
    counting: 'down',
    paused: true,
    finished: false
  })
})

test('continues from the time left at the pause after resuming', () => {
  const resumed = resumeTimer(pausedWith59600msLeft, RESUMED_MS, 0)
  assert.deepEqual(readingsAfter(countdown, resumed, RESUMED_MS, [0, 599, 600, 59_599, 59_600]), [
    ['work', null, 60],
    ['work', null, 60],
    ['work', null, 59],
    ['work', null, 1],
    ['finished', null, 0]
  ])
})

test('counts a resume lead-in down before continuing from the time left at the pause', () => {
  const resumed = resumeTimer(pausedWith59600msLeft, RESUMED_MS, 3_000)
  assert.deepEqual(readingsAfter(countdown, resumed, RESUMED_MS, [0, 2_999, 3_000, 3_600]), [
    ['lead_in', null, 3],
    ['lead_in', null, 1],
    ['work', null, 60],
    ['work', null, 59]
  ])
})

test('shows the untouched duration as paused when paused during the lead-in', () => {
  assert.deepEqual(timerDisplayOf(countdown, pauseTimer(started, GO_MS - 4_000), RESUMED_MS), {
    phase: 'work',
    round: null,
    totalRounds: null,
    seconds: 90,
    secondsLeft: 90,
    counting: 'down',
    paused: true,
    finished: false
  })
})

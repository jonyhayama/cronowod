import assert from 'node:assert/strict'
import { test } from 'node:test'
import { timerDisplayOf } from '../../shared/utils/timer-display.ts'
import { pauseTimer, resetTimer, resumeTimer } from '../../shared/utils/timer-state.ts'
import { GO_MS, LEAD_IN_MS, readingsAfter, started } from './timer-fixtures.ts'
import type { AmrapTimer } from '../../shared/utils/timer-config.ts'

const amrap: AmrapTimer = { type: 'amrap', durationSeconds: 1_200 }

const pausedAfter600400ms = pauseTimer(started, GO_MS + 600_400)
const RESUMED_MS = GO_MS + 900_000

test('shows zero while idle', () => {
  assert.deepEqual(timerDisplayOf(amrap, resetTimer(), GO_MS), {
    phase: 'idle',
    round: null,
    totalRounds: null,
    seconds: 0,
    secondsLeft: 1_200,
    counting: 'up',
    paused: false,
    finished: false
  })
})

test('counts the lead-in down from its full length at the instant start is pressed', () => {
  assert.deepEqual(timerDisplayOf(amrap, started, GO_MS - LEAD_IN_MS), {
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

test('reads 3, 2, 1 through the last seconds of the lead-in and starts work at zero at the instant it ends', () => {
  assert.deepEqual(readingsAfter(amrap, started, GO_MS, [-3_001, -3_000, -2_001, -2_000, -1_000, -1, 0]), [
    ['lead_in', null, 4],
    ['lead_in', null, 3],
    ['lead_in', null, 3],
    ['lead_in', null, 2],
    ['lead_in', null, 1],
    ['lead_in', null, 1],
    ['work', null, 0]
  ])
})

test('counts the elapsed time up from zero at the instant work starts', () => {
  assert.deepEqual(timerDisplayOf(amrap, started, GO_MS), {
    phase: 'work',
    round: null,
    totalRounds: null,
    seconds: 0,
    secondsLeft: 1_200,
    counting: 'up',
    paused: false,
    finished: false
  })
})

test('rounds the elapsed time down, so each second reads once it has fully passed', () => {
  assert.deepEqual(readingsAfter(amrap, started, GO_MS, [999, 1_000, 59_999, 60_000, 1_199_999]), [
    ['work', null, 0],
    ['work', null, 1],
    ['work', null, 59],
    ['work', null, 60],
    ['work', null, 1_199]
  ])
})

test('finishes showing the full duration at the instant the duration ends', () => {
  assert.deepEqual(timerDisplayOf(amrap, started, GO_MS + 1_200_000), {
    phase: 'finished',
    round: null,
    totalRounds: null,
    seconds: 1_200,
    secondsLeft: 0,
    counting: 'up',
    paused: false,
    finished: true
  })
})

test('stays finished at the full duration long after the duration ends', () => {
  assert.deepEqual(readingsAfter(amrap, started, GO_MS, [1_200_001, 7_200_000]), [
    ['finished', null, 1_200],
    ['finished', null, 1_200]
  ])
})

test('freezes the elapsed time while paused', () => {
  assert.deepEqual(timerDisplayOf(amrap, pausedAfter600400ms, RESUMED_MS), {
    phase: 'work',
    round: null,
    totalRounds: null,
    seconds: 600,
    secondsLeft: 600,
    counting: 'up',
    paused: true,
    finished: false
  })
})

test('continues counting up from the elapsed time at the pause after resuming', () => {
  const resumed = resumeTimer(pausedAfter600400ms, RESUMED_MS, 0)
  assert.deepEqual(readingsAfter(amrap, resumed, RESUMED_MS, [0, 599, 600, 599_599, 599_600]), [
    ['work', null, 600],
    ['work', null, 600],
    ['work', null, 601],
    ['work', null, 1_199],
    ['finished', null, 1_200]
  ])
})

test('counts a resume lead-in down before continuing from the elapsed time at the pause', () => {
  const resumed = resumeTimer(pausedAfter600400ms, RESUMED_MS, 3_000)
  assert.deepEqual(readingsAfter(amrap, resumed, RESUMED_MS, [0, 2_999, 3_000, 3_600]), [
    ['lead_in', null, 3],
    ['lead_in', null, 1],
    ['work', null, 600],
    ['work', null, 601]
  ])
})

test('shows zero as paused when paused during the lead-in', () => {
  assert.deepEqual(timerDisplayOf(amrap, pauseTimer(started, GO_MS - 4_000), RESUMED_MS), {
    phase: 'work',
    round: null,
    totalRounds: null,
    seconds: 0,
    secondsLeft: 1_200,
    counting: 'up',
    paused: true,
    finished: false
  })
})

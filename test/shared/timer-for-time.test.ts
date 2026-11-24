import assert from 'node:assert/strict'
import { test } from 'node:test'
import { timerDisplayOf } from '../../shared/utils/timer-display.ts'
import { pauseTimer, resetTimer, resumeTimer } from '../../shared/utils/timer-state.ts'
import { GO_MS, readingsAfter, started } from './timer-fixtures.ts'
import type { ForTimeTimer } from '../../shared/utils/timer-config.ts'

const capped: ForTimeTimer = { type: 'for_time', capSeconds: 600 }
const uncapped: ForTimeTimer = { type: 'for_time' }

const pausedAfter12345ms = pauseTimer(started, GO_MS + 12_345)
const RESUMED_MS = GO_MS + 300_000

test('shows zero while idle', () => {
  assert.deepEqual(timerDisplayOf(capped, resetTimer(), GO_MS), {
    phase: 'idle',
    round: null,
    totalRounds: null,
    seconds: 0,
    secondsLeft: 600,
    counting: 'up',
    paused: false,
    finished: false
  })
})

test('counts the lead-in down before counting up from zero at the instant it ends', () => {
  assert.deepEqual(readingsAfter(capped, started, GO_MS, [-10_000, -3_000, -1, 0]), [
    ['lead_in', null, 10],
    ['lead_in', null, 3],
    ['lead_in', null, 1],
    ['work', null, 0]
  ])
})

test('counts the elapsed time up as of the instant the lead-in ends', () => {
  assert.deepEqual(timerDisplayOf(capped, started, GO_MS), {
    phase: 'work',
    round: null,
    totalRounds: null,
    seconds: 0,
    secondsLeft: 600,
    counting: 'up',
    paused: false,
    finished: false
  })
})

test('rounds the elapsed time down, so each second reads once it has fully passed', () => {
  assert.deepEqual(readingsAfter(capped, started, GO_MS, [999, 1_000, 59_999, 60_000]), [
    ['work', null, 0],
    ['work', null, 1],
    ['work', null, 59],
    ['work', null, 60]
  ])
})

test('rounds the time left before the cap up, so it ticks at the same instant as the elapsed time', () => {
  const readings = [596_999, 597_000, 599_999].map((offsetMs) => {
    const { seconds, secondsLeft } = timerDisplayOf(capped, started, GO_MS + offsetMs)
    return [seconds, secondsLeft]
  })
  assert.deepEqual(readings, [[596, 4], [597, 3], [599, 1]])
})

test('finishes showing the cap at the instant the cap is reached', () => {
  assert.deepEqual(readingsAfter(capped, started, GO_MS, [599_999]), [['work', null, 599]])
  assert.deepEqual(timerDisplayOf(capped, started, GO_MS + 600_000), {
    phase: 'finished',
    round: null,
    totalRounds: null,
    seconds: 600,
    secondsLeft: 0,
    counting: 'up',
    paused: false,
    finished: true
  })
})

test('stays finished at the cap after the cap is reached', () => {
  assert.deepEqual(readingsAfter(capped, started, GO_MS, [600_001, 7_200_000]), [
    ['finished', null, 600],
    ['finished', null, 600]
  ])
})

test('keeps counting up past an hour when there is no cap', () => {
  assert.deepEqual(timerDisplayOf(uncapped, started, GO_MS + 5_400_000), {
    phase: 'work',
    round: null,
    totalRounds: null,
    seconds: 5_400,
    secondsLeft: null,
    counting: 'up',
    paused: false,
    finished: false
  })
})

test('freezes the elapsed time while paused', () => {
  assert.deepEqual(timerDisplayOf(capped, pausedAfter12345ms, RESUMED_MS), {
    phase: 'work',
    round: null,
    totalRounds: null,
    seconds: 12,
    secondsLeft: 588,
    counting: 'up',
    paused: true,
    finished: false
  })
})

test('continues counting up from the elapsed time at the pause after resuming', () => {
  const resumed = resumeTimer(pausedAfter12345ms, RESUMED_MS, 0)
  assert.deepEqual(readingsAfter(capped, resumed, RESUMED_MS, [0, 654, 655, 587_654, 587_655]), [
    ['work', null, 12],
    ['work', null, 12],
    ['work', null, 13],
    ['work', null, 599],
    ['finished', null, 600]
  ])
})

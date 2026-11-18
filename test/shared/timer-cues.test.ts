import assert from 'node:assert/strict'
import { test } from 'node:test'
import { timerCueOf } from '../../shared/utils/timer-cues.ts'
import { timerDisplayOf } from '../../shared/utils/timer-display.ts'
import { pauseTimer, resetTimer, resumeTimer, startTimer } from '../../shared/utils/timer-state.ts'
import { GO_MS, PRESSED_MS, started } from './timer-fixtures.ts'
import type { TimerConfig } from '../../shared/utils/timer-config.ts'
import type { TimerState } from '../../shared/utils/timer-state.ts'

const SAMPLE_STEP_MS = 100

const countdown: TimerConfig = { type: 'countdown', durationSeconds: 90 }
const tabata: TimerConfig = { type: 'tabata', rounds: 2, workSeconds: 5, restSeconds: 4 }
const forTime: TimerConfig = { type: 'for_time', capSeconds: 5 }

const cuesOver = (timer: TimerConfig, state: TimerState, fromOffsetMs: number, toOffsetMs: number) => {
  const offsetsMs = Array.from({ length: (toOffsetMs - fromOffsetMs) / SAMPLE_STEP_MS + 1 }, (_, index) => fromOffsetMs + index * SAMPLE_STEP_MS)
  const displays = offsetsMs.map(offsetMs => timerDisplayOf(timer, state, GO_MS + offsetMs))
  return displays.slice(1).flatMap((display, index) => {
    const cue = timerCueOf(displays[index]!, display)
    return cue ? [[offsetsMs[index + 1], cue]] : []
  })
}

test('beeps short on each of the last 3 seconds of the lead-in and long at the start', () => {
  assert.deepEqual(cuesOver(countdown, started, -10_000, 500), [
    [-3_000, 'short'],
    [-2_000, 'short'],
    [-1_000, 'short'],
    [0, 'long']
  ])
})

test('beeps short on each of the last 3 seconds of every interval and long when the next one starts or the timer finishes', () => {
  assert.deepEqual(cuesOver(tabata, started, -500, 20_000), [
    [0, 'long'],
    [2_000, 'short'],
    [3_000, 'short'],
    [4_000, 'short'],
    [5_000, 'long'],
    [6_000, 'short'],
    [7_000, 'short'],
    [8_000, 'short'],
    [9_000, 'long'],
    [11_000, 'short'],
    [12_000, 'short'],
    [13_000, 'short'],
    [14_000, 'long']
  ])
})

test('never beeps short while counting up and beeps long when the cap is reached', () => {
  assert.deepEqual(cuesOver(forTime, started, -500, 8_000), [
    [0, 'long'],
    [5_000, 'long']
  ])
})

test('gives no cue while paused', () => {
  assert.deepEqual(cuesOver(countdown, pauseTimer(started, GO_MS + 87_500), 0, 10_000), [])
})

test('gives no cue on pausing or resuming in the middle of a second', () => {
  const paused = pauseTimer(started, GO_MS + 40_500)
  const resumed = resumeTimer(paused, GO_MS + 50_000, 0)
  assert.equal(timerCueOf(timerDisplayOf(countdown, started, GO_MS + 40_500), timerDisplayOf(countdown, paused, GO_MS + 40_500)), null)
  assert.equal(timerCueOf(timerDisplayOf(countdown, paused, GO_MS + 50_000), timerDisplayOf(countdown, resumed, GO_MS + 50_000)), null)
})

test('beeps short when a resumed countdown ticks into its last 3 seconds', () => {
  const resumed = resumeTimer(pauseTimer(started, GO_MS + 86_500), GO_MS + 100_000, 0)
  assert.deepEqual(cuesOver(countdown, resumed, 100_000, 104_000), [
    [100_500, 'short'],
    [101_500, 'short'],
    [102_500, 'short'],
    [103_500, 'long']
  ])
})

test('gives no cue on resetting, even to a countdown short enough to show 3', () => {
  const short: TimerConfig = { type: 'countdown', durationSeconds: 3 }
  assert.equal(timerCueOf(timerDisplayOf(short, started, GO_MS + 5_000), timerDisplayOf(short, resetTimer(), GO_MS + 5_000)), null)
})

test('gives no cue when start opens a lead-in longer than 3 seconds', () => {
  assert.equal(timerCueOf(timerDisplayOf(countdown, resetTimer(), PRESSED_MS), timerDisplayOf(countdown, started, PRESSED_MS)), null)
})

test('beeps short when start opens a lead-in of 3 seconds', () => {
  const startedWith3sLeadIn = startTimer(PRESSED_MS, 3_000)
  assert.equal(timerCueOf(timerDisplayOf(countdown, resetTimer(), PRESSED_MS), timerDisplayOf(countdown, startedWith3sLeadIn, PRESSED_MS)), 'short')
})

test('beeps long when start has no lead-in', () => {
  const startedNow = startTimer(PRESSED_MS, 0)
  assert.equal(timerCueOf(timerDisplayOf(countdown, resetTimer(), PRESSED_MS), timerDisplayOf(countdown, startedNow, PRESSED_MS)), 'long')
})

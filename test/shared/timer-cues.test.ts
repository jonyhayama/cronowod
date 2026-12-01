import assert from 'node:assert/strict'
import { test } from 'node:test'
import { timerCueOf } from '../../shared/utils/timer-cues.ts'
import { timerDisplayOf } from '../../shared/utils/timer-display.ts'
import { pauseTimer, resetTimer, resumeTimer, startTimer } from '../../shared/utils/timer-state.ts'
import { GO_MS, PRESSED_MS, started } from './timer-fixtures.ts'
import type { TimerConfig } from '../../shared/utils/timer-config.ts'
import type { TimerState } from '../../shared/utils/timer-state.ts'

const SAMPLE_STEP_MS = 100

const amrap: TimerConfig = { type: 'amrap', durationSeconds: 90 }
const tabata: TimerConfig = { type: 'tabata', rounds: 2, workSeconds: 5, restSeconds: 4 }
const cappedForTime: TimerConfig = { type: 'for_time', capSeconds: 5 }
const uncappedForTime: TimerConfig = { type: 'for_time' }

const cuesOver = (timer: TimerConfig, state: TimerState, fromOffsetMs: number, toOffsetMs: number) => {
  const offsetsMs = Array.from({ length: (toOffsetMs - fromOffsetMs) / SAMPLE_STEP_MS + 1 }, (_, index) => fromOffsetMs + index * SAMPLE_STEP_MS)
  const displays = offsetsMs.map(offsetMs => timerDisplayOf(timer, state, GO_MS + offsetMs))
  return displays.slice(1).flatMap((display, index) => {
    const cue = timerCueOf(displays[index]!, display)
    return cue ? [[offsetsMs[index + 1], cue]] : []
  })
}

test('beeps short on each of the last 3 seconds of the lead-in and long at the start', () => {
  assert.deepEqual(cuesOver(amrap, started, -10_000, 500), [
    [-3_000, 'short'],
    [-2_000, 'short'],
    [-1_000, 'short'],
    [0, 'long']
  ])
})

test('beeps short on each of the last 3 seconds of an AMRAP and long when it finishes', () => {
  assert.deepEqual(cuesOver(amrap, started, 80_000, 95_000), [
    [87_000, 'short'],
    [88_000, 'short'],
    [89_000, 'short'],
    [90_000, 'long']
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
    [14_000, 'long'],
    [15_000, 'short'],
    [16_000, 'short'],
    [17_000, 'short'],
    [18_000, 'long']
  ])
})

test('beeps short on each of the last 3 seconds before a For Time cap and long when the cap is reached', () => {
  assert.deepEqual(cuesOver(cappedForTime, started, -500, 8_000), [
    [0, 'long'],
    [2_000, 'short'],
    [3_000, 'short'],
    [4_000, 'short'],
    [5_000, 'long']
  ])
})

test('beeps only long at the start of a For Time without a cap, since it has no end to count to', () => {
  assert.deepEqual(cuesOver(uncappedForTime, started, -500, 60_000), [
    [0, 'long']
  ])
})

test('gives no cue while paused', () => {
  assert.deepEqual(cuesOver(amrap, pauseTimer(started, GO_MS + 87_500), 0, 10_000), [])
})

test('gives no cue on pausing or resuming in the middle of a second', () => {
  const paused = pauseTimer(started, GO_MS + 40_500)
  const resumed = resumeTimer(paused, GO_MS + 50_000, 0)
  assert.equal(timerCueOf(timerDisplayOf(amrap, started, GO_MS + 40_500), timerDisplayOf(amrap, paused, GO_MS + 40_500)), null)
  assert.equal(timerCueOf(timerDisplayOf(amrap, paused, GO_MS + 50_000), timerDisplayOf(amrap, resumed, GO_MS + 50_000)), null)
})

test('beeps short when a resumed AMRAP ticks into its last 3 seconds', () => {
  const resumed = resumeTimer(pauseTimer(started, GO_MS + 86_500), GO_MS + 100_000, 0)
  assert.deepEqual(cuesOver(amrap, resumed, 100_000, 104_000), [
    [100_500, 'short'],
    [101_500, 'short'],
    [102_500, 'short'],
    [103_500, 'long']
  ])
})

test('gives no cue on resetting, even to an AMRAP only 3 seconds long', () => {
  const short: TimerConfig = { type: 'amrap', durationSeconds: 3 }
  assert.equal(timerCueOf(timerDisplayOf(short, started, GO_MS + 5_000), timerDisplayOf(short, resetTimer(), GO_MS + 5_000)), null)
})

test('gives no cue when start opens a lead-in longer than 3 seconds', () => {
  assert.equal(timerCueOf(timerDisplayOf(amrap, resetTimer(), PRESSED_MS), timerDisplayOf(amrap, started, PRESSED_MS)), null)
})

test('beeps short when start opens a lead-in of 3 seconds', () => {
  const startedWith3sLeadIn = startTimer(PRESSED_MS, 3_000)
  assert.equal(timerCueOf(timerDisplayOf(amrap, resetTimer(), PRESSED_MS), timerDisplayOf(amrap, startedWith3sLeadIn, PRESSED_MS)), 'short')
})

test('beeps long when start has no lead-in', () => {
  const startedNow = startTimer(PRESSED_MS, 0)
  assert.equal(timerCueOf(timerDisplayOf(amrap, resetTimer(), PRESSED_MS), timerDisplayOf(amrap, startedNow, PRESSED_MS)), 'long')
})

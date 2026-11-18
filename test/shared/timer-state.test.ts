import assert from 'node:assert/strict'
import { test } from 'node:test'
import { pauseTimer, resetTimer, resumeTimer, startTimer } from '../../shared/utils/timer-state.ts'
import { GO_MS, PRESSED_MS, started } from './timer-fixtures.ts'

const pausedAfter7500ms = pauseTimer(started, GO_MS + 7_500)
const RESUMED_MS = GO_MS + 60_000

test('starting sets the start a lead-in after now with no elapsed time banked', () => {
  assert.deepEqual(startTimer(PRESSED_MS, 10_000), {
    status: 'running',
    startsAt: '2026-11-18T19:00:10.000Z',
    pausedElapsedMs: 0
  })
})

test('starting with no lead-in sets the start at now', () => {
  assert.deepEqual(startTimer(PRESSED_MS, 0), {
    status: 'running',
    startsAt: '2026-11-18T19:00:00.000Z',
    pausedElapsedMs: 0
  })
})

test('pausing banks the time elapsed since the start', () => {
  assert.deepEqual(pausedAfter7500ms, { status: 'paused', pausedElapsedMs: 7_500 })
})

test('pausing during the lead-in banks no elapsed time', () => {
  assert.deepEqual(pauseTimer(started, GO_MS - 4_000), { status: 'paused', pausedElapsedMs: 0 })
})

test('resuming sets a new start a lead-in after now and keeps the banked time', () => {
  assert.deepEqual(resumeTimer(pausedAfter7500ms, RESUMED_MS, 3_000), {
    status: 'running',
    startsAt: '2026-11-18T19:01:13.000Z',
    pausedElapsedMs: 7_500
  })
})

test('pausing again adds the time since the resumed start to the banked time', () => {
  const resumed = resumeTimer(pausedAfter7500ms, RESUMED_MS, 3_000)
  assert.deepEqual(pauseTimer(resumed, RESUMED_MS + 5_250), { status: 'paused', pausedElapsedMs: 9_750 })
})

test('resetting returns the timer to idle', () => {
  assert.deepEqual(resetTimer(), { status: 'idle' })
})

test('pausing a timer that is not running leaves it unchanged', () => {
  const idle = resetTimer()
  assert.equal(pauseTimer(idle, GO_MS), idle)
  assert.equal(pauseTimer(pausedAfter7500ms, GO_MS + 9_000), pausedAfter7500ms)
})

test('resuming a timer that is not paused leaves it unchanged', () => {
  const idle = resetTimer()
  assert.equal(resumeTimer(idle, GO_MS, 0), idle)
  assert.equal(resumeTimer(started, GO_MS, 0), started)
})

test('every state survives a JSON round trip unchanged', () => {
  const states = [resetTimer(), started, pausedAfter7500ms, resumeTimer(pausedAfter7500ms, RESUMED_MS, 0)]
  assert.deepEqual(states.map(state => JSON.parse(JSON.stringify(state))), states)
})

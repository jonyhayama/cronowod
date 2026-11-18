import assert from 'node:assert/strict'
import { test } from 'node:test'
import { screenStateOf, screenWorkoutTextOf } from '../../app/utils/screen-state.ts'

const EMOM_TIMER = { type: 'emom', rounds: 10, intervalSeconds: 60 }

test('reads a new screen as idle with no timer and no workout', () => {
  assert.deepEqual(screenStateOf({ workoutId: null, timer: null, status: 'idle' }), {
    timer: null,
    timerState: { status: 'idle' },
    workout: null
  })
})

test('reads a running screen as its timer, start time, elapsed time and workout', () => {
  const state = {
    workoutId: '00000000-0000-4000-8000-000000000401',
    workout: { title: 'EMOM 10', description: '12 wall balls' },
    timer: EMOM_TIMER,
    status: 'running',
    startsAt: '2026-11-18T19:00:10Z',
    pausedElapsedMs: 1500
  }
  assert.deepEqual(screenStateOf(state), {
    timer: EMOM_TIMER,
    timerState: { status: 'running', startsAt: '2026-11-18T19:00:10Z', pausedElapsedMs: 1500 },
    workout: { title: 'EMOM 10', description: '12 wall balls' }
  })
})

test('reads a paused screen as its elapsed time', () => {
  assert.deepEqual(screenStateOf({ timer: EMOM_TIMER, status: 'paused', pausedElapsedMs: 42_000 }).timerState, {
    status: 'paused',
    pausedElapsedMs: 42_000
  })
})

test('counts a missing elapsed time as zero', () => {
  assert.deepEqual(screenStateOf({ timer: EMOM_TIMER, status: 'running', startsAt: '2026-11-18T19:00:10Z' }).timerState, {
    status: 'running',
    startsAt: '2026-11-18T19:00:10Z',
    pausedElapsedMs: 0
  })
})

test('reads a running screen without a start time as idle', () => {
  assert.deepEqual(screenStateOf({ timer: EMOM_TIMER, status: 'running' }).timerState, { status: 'idle' })
})

test('reads a screen whose timer type is unknown as idle with no timer', () => {
  const state = screenStateOf({ timer: { type: 'stopwatch' }, status: 'running', startsAt: '2026-11-18T19:00:10Z' })
  assert.deepEqual({ timer: state.timer, timerState: state.timerState }, { timer: null, timerState: { status: 'idle' } })
})

test('reads a state that is not an object as idle', () => {
  assert.deepEqual(screenStateOf(null), { timer: null, timerState: { status: 'idle' }, workout: null })
})

test('shows a workout as its title above its description', () => {
  assert.equal(screenWorkoutTextOf({ title: 'Fran', description: '21-15-9' }), 'Fran\n\n21-15-9')
})

test('shows a workout without a description as its title only', () => {
  assert.equal(screenWorkoutTextOf({ title: 'Fran', description: '' }), 'Fran')
})

test('shows no workout text when the screen has no workout', () => {
  assert.equal(screenWorkoutTextOf(null), '')
})

import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  benchmarkWorkoutOf,
  clearScreen,
  EMPTY_SCREEN_STATE,
  isTimerInProgress,
  loadScreen,
  needsConfirmation,
  pauseScreen,
  resumeScreen,
  screenActionsOf,
  screenBadgeOf,
  screenStateOf,
  startScreen,
  zeroScreen
} from '../../app/utils/screen-state.ts'
import { timerDisplayOf } from '../../shared/utils/timer-display.ts'
import type { ScreenState } from '../../app/utils/screen-state.ts'
import type { EmomTimer } from '../../shared/utils/timer-config.ts'

const EMOM_TIMER: EmomTimer = { type: 'emom', rounds: 10, intervalSeconds: 60 }
const WORKOUT = {
  id: '00000000-0000-4000-8000-000000000401',
  title: 'EMOM 10',
  description: '12 wall balls',
  font_size: null,
  show_title: true,
  line_height: null,
  panel_width: null
}
const PRESSED_MS = Date.parse('2026-11-18T19:00:00.000Z')

const LOADED: ScreenState = {
  workoutId: WORKOUT.id,
  workout: { title: 'EMOM 10', description: '12 wall balls', fontSize: null, showTitle: true, lineHeight: null, panelWidth: null },
  timer: EMOM_TIMER,
  status: 'idle'
}
const RUNNING: ScreenState = { ...LOADED, status: 'running', startsAt: '2026-11-18T19:00:10.000Z', pausedElapsedMs: 0 }
const PAUSED: ScreenState = { ...LOADED, status: 'paused', pausedElapsedMs: 42_000 }

const displayAt = (state: ScreenState, nowMs: number) => timerDisplayOf(EMOM_TIMER, state, nowMs)

test('reads a stored state the validator accepts as it is', () => {
  assert.deepEqual(screenStateOf(RUNNING), RUNNING)
})

test('reads a stored state the validator rejects as an empty idle screen', () => {
  assert.deepEqual(
    [screenStateOf({ ...LOADED, status: 'running' }), screenStateOf({ ...LOADED, timer: { type: 'stopwatch' } }), screenStateOf(null)],
    [EMPTY_SCREEN_STATE, EMPTY_SCREEN_STATE, EMPTY_SCREEN_STATE]
  )
})

test('loads a workout as an idle screen with its timer and a snapshot of its title, description and panel settings', () => {
  assert.deepEqual(loadScreen(EMOM_TIMER, WORKOUT)(EMPTY_SCREEN_STATE, PRESSED_MS), LOADED)
})

test('loads a benchmark as a workout with no stored id, titled by its name, with the panel settings of a new workout', () => {
  const fran = { category: 'girls' as const, name: 'Fran', description: '21-15-9 repetições de:\nThrusters\nPull-ups', timer: { type: 'for_time' as const } }

  assert.deepEqual(loadScreen(fran.timer, benchmarkWorkoutOf(fran))(EMPTY_SCREEN_STATE, PRESSED_MS), {
    workoutId: null,
    workout: { title: 'Fran', description: '21-15-9 repetições de:\nThrusters\nPull-ups', fontSize: null, showTitle: true, lineHeight: null, panelWidth: null },
    timer: { type: 'for_time' },
    status: 'idle'
  })
})

test('loads the text size, title switch, line height and panel width a coach chose for a workout into its snapshot', () => {
  const chosen = { ...WORKOUT, font_size: 6.5, show_title: false, line_height: 1.7, panel_width: 55 }
  const { workout } = loadScreen(EMOM_TIMER, chosen)(EMPTY_SCREEN_STATE, PRESSED_MS)

  assert.deepEqual(workout, { title: 'EMOM 10', description: '12 wall balls', fontSize: 6.5, showTitle: false, lineHeight: 1.7, panelWidth: 55 })
})

test('loads a timer alone as an idle screen with no workout', () => {
  assert.deepEqual(loadScreen(EMOM_TIMER, null)(RUNNING, PRESSED_MS), { workoutId: null, workout: null, timer: EMOM_TIMER, status: 'idle' })
})

test('starts a loaded screen after the chosen lead-in', () => {
  assert.deepEqual(startScreen(10)(LOADED, PRESSED_MS), RUNNING)
})

test('pauses a running screen at the time it has run', () => {
  assert.deepEqual(pauseScreen(RUNNING, Date.parse('2026-11-18T19:00:52.000Z')), PAUSED)
})

test('resumes a paused screen after a 3-second lead-in', () => {
  assert.deepEqual(resumeScreen(PAUSED, PRESSED_MS), { ...LOADED, status: 'running', startsAt: '2026-11-18T19:00:03.000Z', pausedElapsedMs: 42_000 })
})

test('zeroes a screen back to idle and keeps what is loaded', () => {
  assert.deepEqual(zeroScreen(PAUSED, PRESSED_MS), LOADED)
})

test('clears a screen to idle with nothing loaded', () => {
  assert.deepEqual(clearScreen(RUNNING, PRESSED_MS), { workoutId: null, workout: null, timer: null, status: 'idle' })
})

test('leaves a screen as it is when pausing one that is not running', () => {
  assert.deepEqual(pauseScreen(PAUSED, PRESSED_MS), PAUSED)
})

test('offers to start or swap a loaded idle screen', () => {
  assert.deepEqual(screenActionsOf(LOADED, displayAt(LOADED, PRESSED_MS)), ['start', 'clear'])
})

test('offers to pause, zero or swap a running screen, its lead-in included', () => {
  assert.deepEqual(screenActionsOf(RUNNING, displayAt(RUNNING, PRESSED_MS)), ['pause', 'zero', 'clear'])
})

test('offers to resume, zero or swap a paused screen', () => {
  assert.deepEqual(screenActionsOf(PAUSED, displayAt(PAUSED, PRESSED_MS)), ['resume', 'zero', 'clear'])
})

test('offers only to zero or swap a screen whose timer finished', () => {
  const afterTenRoundsMs = Date.parse('2026-11-18T19:10:10.000Z')

  assert.deepEqual(screenActionsOf(RUNNING, displayAt(RUNNING, afterTenRoundsMs)), ['zero', 'clear'])
})

test('offers nothing to do on a screen with nothing loaded', () => {
  assert.deepEqual(screenActionsOf(EMPTY_SCREEN_STATE, null), [])
})

test('counts a running or paused timer as in progress, but not an idle or finished one', () => {
  const finishedMs = Date.parse('2026-11-18T19:10:10.000Z')

  assert.deepEqual(
    [RUNNING, PAUSED, LOADED].map(state => isTimerInProgress(displayAt(state, PRESSED_MS))).concat(isTimerInProgress(displayAt(RUNNING, finishedMs))),
    [true, true, false, false]
  )
})

test('asks before zeroing or swapping a timer in progress', () => {
  const running = displayAt(RUNNING, PRESSED_MS)

  assert.deepEqual(
    [needsConfirmation('zero', running), needsConfirmation('clear', running), needsConfirmation('pause', running)],
    [true, true, false]
  )
})

test('swaps a finished or idle timer without asking', () => {
  const finished = displayAt(RUNNING, Date.parse('2026-11-18T19:10:10.000Z'))

  assert.deepEqual([needsConfirmation('clear', finished), needsConfirmation('clear', displayAt(LOADED, PRESSED_MS))], [false, false])
})

test('badges a running screen as running while its timer has not finished', () => {
  assert.equal(screenBadgeOf('running', displayAt(RUNNING, PRESSED_MS + 20_000)), 'running')
})

test('badges a running screen as finished once its timer has finished', () => {
  const finishedMs = PRESSED_MS + 10_000 + 10 * 60_000
  assert.equal(screenBadgeOf('running', displayAt(RUNNING, finishedMs)), 'finished')
})

test('badges a screen without a timer by its status', () => {
  assert.equal(screenBadgeOf('idle', null), 'idle')
})

import { WORKOUT_FONT_SIZE_CASES } from './workout-font-size-cases.ts'
import { MAX_TIMER_NAME_LENGTH } from '../../shared/utils/timer-validation.ts'

export interface ScreenStateCase {
  name: string
  state: unknown
  valid: boolean
}

const EMOM_TIMER = { type: 'emom', rounds: 10, intervalSeconds: 60 }
const WORKOUT_ID = '00000000-0000-4000-8000-000000000401'
const WORKOUT = { title: 'EMOM 10', description: '12 wall balls', fontSize: null }

const EMPTY = { workoutId: null, workout: null, timer: null, status: 'idle' }
const LOADED = { workoutId: WORKOUT_ID, workout: WORKOUT, timer: EMOM_TIMER, status: 'idle' }
const RUNNING = { ...LOADED, status: 'running', startsAt: '2026-11-18T19:00:10.000Z', pausedElapsedMs: 0 }
const PAUSED = { ...LOADED, status: 'paused', pausedElapsedMs: 42_000 }

const without = (state: Record<string, unknown>, field: string) =>
  Object.fromEntries(Object.entries(state).filter(([key]) => key !== field))

const withWorkoutFontSize = (fontSize: unknown) => ({ ...LOADED, workout: { ...WORKOUT, fontSize } })

export const SCREEN_STATE_CASES: ScreenStateCase[] = [
  { name: 'an idle screen with nothing loaded', state: EMPTY, valid: true },
  { name: 'an idle screen with a workout and its timer loaded', state: LOADED, valid: true },
  { name: 'an idle screen with a timer and no workout', state: { ...LOADED, workoutId: null, workout: null }, valid: true },
  { name: 'a running screen', state: RUNNING, valid: true },
  { name: 'a running screen whose start time has no milliseconds', state: { ...RUNNING, startsAt: '2026-11-18T19:00:10Z' }, valid: true },
  { name: 'a running screen that starts on a leap day', state: { ...RUNNING, startsAt: '2028-02-29T19:00:10.000Z' }, valid: true },
  { name: 'a running screen resumed after a pause', state: { ...RUNNING, pausedElapsedMs: 42_000 }, valid: true },
  { name: 'a paused screen', state: PAUSED, valid: true },
  { name: 'a paused screen at the very start', state: { ...PAUSED, pausedElapsedMs: 0 }, valid: true },
  { name: 'a workout with an empty description', state: { ...LOADED, workout: { title: 'Fran', description: '' } }, valid: true },
  { name: 'a workout id in upper case', state: { ...LOADED, workoutId: WORKOUT_ID.toUpperCase() }, valid: true },
  { name: 'a state with extra fields', state: { ...RUNNING, note: 'hard' }, valid: true },
  { name: 'a state that is not an object', state: 'idle', valid: false },
  { name: 'a state that is an array', state: [EMPTY], valid: false },
  { name: 'a state without a status', state: without(EMPTY, 'status'), valid: false },
  { name: 'a state with an unknown status', state: { ...EMPTY, status: 'finished' }, valid: false },
  { name: 'a running screen without a start time', state: without(RUNNING, 'startsAt'), valid: false },
  { name: 'a running screen whose start time is not a timestamp', state: { ...RUNNING, startsAt: 'soon' }, valid: false },
  { name: 'a running screen whose start time is a number', state: { ...RUNNING, startsAt: 1_795_028_410_000 }, valid: false },
  { name: 'a running screen whose start time has a time zone offset', state: { ...RUNNING, startsAt: '2026-11-18T16:00:10-03:00' }, valid: false },
  { name: 'a running screen whose start time is not a calendar date', state: { ...RUNNING, startsAt: '2026-02-30T19:00:10.000Z' }, valid: false },
  { name: 'a running screen whose start time is at hour 24', state: { ...RUNNING, startsAt: '2026-11-18T24:00:00.000Z' }, valid: false },
  { name: 'a running screen whose start time has a year before 1000', state: { ...RUNNING, startsAt: '0999-11-18T19:00:10.000Z' }, valid: false },
  { name: 'a running screen without an elapsed time', state: without(RUNNING, 'pausedElapsedMs'), valid: false },
  { name: 'a running screen with a negative elapsed time', state: { ...RUNNING, pausedElapsedMs: -1 }, valid: false },
  { name: 'a running screen with a fractional elapsed time', state: { ...RUNNING, pausedElapsedMs: 1.5 }, valid: false },
  { name: 'a paused screen without an elapsed time', state: without(PAUSED, 'pausedElapsedMs'), valid: false },
  { name: 'a paused screen whose elapsed time is text', state: { ...PAUSED, pausedElapsedMs: '42000' }, valid: false },
  { name: 'a running screen without a timer', state: { ...RUNNING, timer: null }, valid: false },
  { name: 'a paused screen without a timer', state: { ...PAUSED, timer: null }, valid: false },
  { name: 'an idle screen with an invalid timer', state: { ...LOADED, timer: { type: 'emom', rounds: 0, intervalSeconds: 60 } }, valid: false },
  { name: 'a running screen with an invalid timer', state: { ...RUNNING, timer: { type: 'stopwatch' } }, valid: false },
  { name: 'a running screen whose timer has a name for the TV', state: { ...RUNNING, timer: { ...EMOM_TIMER, name: 'On/Off' } }, valid: true },
  { name: 'an idle screen whose timer name is too long', state: { ...LOADED, timer: { ...EMOM_TIMER, name: 'A'.repeat(MAX_TIMER_NAME_LENGTH + 1) } }, valid: false },
  { name: 'a state missing the timer field', state: without(EMPTY, 'timer'), valid: false },
  { name: 'a state missing the workout id field', state: without(EMPTY, 'workoutId'), valid: false },
  { name: 'a state missing the workout field', state: without(EMPTY, 'workout'), valid: false },
  { name: 'a workout id that is not a uuid', state: { ...LOADED, workoutId: 'fran' }, valid: false },
  { name: 'a workout id that is a number', state: { ...LOADED, workoutId: 401 }, valid: false },
  { name: 'a workout without a title', state: { ...LOADED, workout: { description: '12 wall balls' } }, valid: false },
  { name: 'a workout whose description is null', state: { ...LOADED, workout: { title: 'Fran', description: null } }, valid: false },
  { name: 'a workout that is text', state: { ...LOADED, workout: 'Fran' }, valid: false },
  { name: 'a workout snapshot from before workouts had a text size', state: { ...LOADED, workout: without(WORKOUT, 'fontSize') }, valid: true },
  ...WORKOUT_FONT_SIZE_CASES.map(({ name, fontSize, valid }) => ({ name: `a workout snapshot with ${name}`, state: withWorkoutFontSize(fontSize), valid })),
  { name: 'a workout snapshot whose text size is written as text', state: withWorkoutFontSize('7.5'), valid: false },
  { name: 'a workout snapshot whose text size is a boolean', state: withWorkoutFontSize(true), valid: false },
  { name: 'a workout snapshot whose text size is an object', state: withWorkoutFontSize({ size: 7.5 }), valid: false }
]

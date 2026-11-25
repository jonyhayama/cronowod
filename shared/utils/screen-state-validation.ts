import { isJsonObject } from './json-object.ts'
import { timerConfigErrorsOf } from './timer-validation.ts'
import { isWorkoutFontSizeChoice } from './workout-font-size.ts'
import { isWorkoutLineHeightChoice } from './workout-line-height.ts'
import { isWorkoutPanelWidthChoice } from './workout-panel-width.ts'
import type { TimerState } from './timer-state.ts'

type ScreenStatus = TimerState['status']

type StatusField = 'startsAt' | 'pausedElapsedMs'

export type ScreenStateField = 'state' | 'status' | StatusField | 'timer' | 'workoutId' | 'workout'

const ISO_TIMESTAMP_PATTERN = /^[1-9]\d{3}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])T([01]\d|2[0-3]):[0-5]\d:[0-5]\d(\.\d{1,3})?Z$/
const ISO_DATE_LENGTH = 'YYYY-MM-DD'.length
const UUID_PATTERN = /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i

// private.is_valid_screen_state in supabase/migrations applies the same rules; change both together
const FIELDS_BY_STATUS: Record<ScreenStatus, StatusField[]> = {
  idle: [],
  running: ['startsAt', 'pausedElapsedMs'],
  paused: ['pausedElapsedMs']
}

const isScreenStatus = (value: unknown): value is ScreenStatus =>
  typeof value === 'string' && Object.hasOwn(FIELDS_BY_STATUS, value)

const isCalendarDateOf = (timestamp: string) => {
  const ms = Date.parse(timestamp)
  return !Number.isNaN(ms) && new Date(ms).toISOString().slice(0, ISO_DATE_LENGTH) === timestamp.slice(0, ISO_DATE_LENGTH)
}

const isIsoTimestamp = (value: unknown) =>
  typeof value === 'string' && ISO_TIMESTAMP_PATTERN.test(value) && isCalendarDateOf(value)

const isElapsedMs = (value: unknown) => typeof value === 'number' && Number.isInteger(value) && value >= 0

const STATUS_FIELD_RULES: Record<StatusField, (value: unknown) => boolean> = {
  startsAt: isIsoTimestamp,
  pausedElapsedMs: isElapsedMs
}

const isTimerFor = (timer: unknown, status: ScreenStatus) =>
  timer === null ? status === 'idle' : timerConfigErrorsOf(timer).length === 0

const isWorkoutId = (value: unknown) => value === null || (typeof value === 'string' && UUID_PATTERN.test(value))

const OPTIONAL_WORKOUT_FIELD_RULES: Record<string, (value: unknown) => boolean> = {
  fontSize: isWorkoutFontSizeChoice,
  showTitle: value => typeof value === 'boolean',
  lineHeight: isWorkoutLineHeightChoice,
  panelWidth: isWorkoutPanelWidthChoice
}

const hasValidOptionalFields = (workout: Record<string, unknown>) =>
  Object.entries(OPTIONAL_WORKOUT_FIELD_RULES).every(([field, isValid]) => workout[field] === undefined || isValid(workout[field]))

const isWorkout = (value: unknown) =>
  value === null
  || (isJsonObject(value) && typeof value.title === 'string' && typeof value.description === 'string' && hasValidOptionalFields(value))

const fieldChecksOf = (state: Record<string, unknown>, status: ScreenStatus): [ScreenStateField, boolean][] => [
  ...FIELDS_BY_STATUS[status].map((field): [ScreenStateField, boolean] => [field, STATUS_FIELD_RULES[field](state[field])]),
  ['timer', isTimerFor(state.timer, status)],
  ['workoutId', isWorkoutId(state.workoutId)],
  ['workout', isWorkout(state.workout)]
]

export const invalidScreenStateFieldsOf = (state: unknown): ScreenStateField[] => {
  if (!isJsonObject(state)) return ['state']
  if (!isScreenStatus(state.status)) return ['status']
  return fieldChecksOf(state, state.status).filter(([, valid]) => !valid).map(([field]) => field)
}

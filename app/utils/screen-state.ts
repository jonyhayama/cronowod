import { resetTimer } from '../../shared/utils/timer-state.ts'
import type { TimerConfig } from '../../shared/utils/timer-config.ts'
import type { TimerState } from '../../shared/utils/timer-state.ts'
import { TIMER_TYPE_LABELS } from './timer-labels.ts'

export interface ScreenWorkout {
  title: string
  description: string
}

export interface ScreenState {
  timer: TimerConfig | null
  timerState: TimerState
  workout: ScreenWorkout | null
}

type JsonObject = Record<string, unknown>

export type ScreenStatus = TimerState['status']

export const SCREEN_STATUS_LABELS: Record<ScreenStatus, string> = {
  idle: 'Aguardando',
  running: 'Rodando',
  paused: 'Pausado'
}

const isJsonObject = (value: unknown): value is JsonObject =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const timerOf = (value: unknown): TimerConfig | null =>
  isJsonObject(value) && typeof value.type === 'string' && Object.hasOwn(TIMER_TYPE_LABELS, value.type)
    ? value as unknown as TimerConfig
    : null

const elapsedMsOf = (value: unknown) => typeof value === 'number' && Number.isFinite(value) ? value : 0

const timerStateOf = (state: JsonObject): TimerState => {
  if (state.status === 'running' && typeof state.startsAt === 'string') {
    return { status: 'running', startsAt: state.startsAt, pausedElapsedMs: elapsedMsOf(state.pausedElapsedMs) }
  }
  if (state.status === 'paused') return { status: 'paused', pausedElapsedMs: elapsedMsOf(state.pausedElapsedMs) }
  return resetTimer()
}

const workoutOf = (value: unknown): ScreenWorkout | null =>
  isJsonObject(value) && typeof value.title === 'string'
    ? { title: value.title, description: typeof value.description === 'string' ? value.description : '' }
    : null

export const screenStateOf = (state: unknown): ScreenState => {
  const fields = isJsonObject(state) ? state : {}
  const timer = timerOf(fields.timer)
  return {
    timer,
    timerState: timer ? timerStateOf(fields) : resetTimer(),
    workout: workoutOf(fields.workout)
  }
}

export const screenWorkoutTextOf = (workout: ScreenWorkout | null) =>
  workout ? [workout.title, workout.description].filter(Boolean).join('\n\n') : ''

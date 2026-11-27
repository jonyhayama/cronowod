import { invalidScreenStateFieldsOf } from '../../shared/utils/screen-state-validation.ts'
import { MS_PER_SECOND } from '../../shared/utils/timer-segments.ts'
import { pauseTimer, resetTimer, resumeTimer, startTimer } from '../../shared/utils/timer-state.ts'
import type { Benchmark } from '../../shared/utils/benchmarks.ts'
import type { TimerConfig } from '../../shared/utils/timer-config.ts'
import type { TimerDisplay } from '../../shared/utils/timer-display.ts'
import type { TimerState } from '../../shared/utils/timer-state.ts'

export interface ScreenWorkout {
  title: string
  description: string
  fontSize?: number | null
  showTitle?: boolean
  lineHeight?: number | null
  panelWidth?: number | null
}

export interface ScreenContent {
  workoutId: string | null
  workout: ScreenWorkout | null
  timer: TimerConfig | null
}

export type ScreenState = ScreenContent & TimerState

export type ScreenStatus = TimerState['status']

export type ScreenCommand = (state: ScreenState, nowMs: number) => ScreenState

export type ScreenAction = 'start' | 'pause' | 'resume' | 'zero' | 'clear'

export interface LoadableWorkout {
  id: string | null
  title: string
  description: string
  font_size: number | null
  show_title: boolean
  line_height: number | null
  panel_width: number | null
}

export type ScreenBadge = ScreenStatus | 'finished'

export const SCREEN_BADGE_LABELS: Record<ScreenBadge, string> = {
  idle: 'Aguardando',
  running: 'Rodando',
  paused: 'Pausado',
  finished: 'Finalizado'
}

export const SCREEN_BADGE_COLORS = {
  idle: 'neutral',
  running: 'success',
  paused: 'warning',
  finished: 'error'
} as const satisfies Record<ScreenBadge, string>

export const DEFAULT_START_LEAD_IN_SECONDS = 10
export const START_LEAD_IN_SECONDS_OPTIONS = [3, 5, DEFAULT_START_LEAD_IN_SECONDS]
const RESUME_LEAD_IN_MS = 3 * MS_PER_SECOND

const INTERRUPTING_ACTIONS: ScreenAction[] = ['zero', 'clear']

export const EMPTY_SCREEN_STATE: ScreenState = { workoutId: null, workout: null, timer: null, ...resetTimer() }

export const screenStateOf = (state: unknown): ScreenState =>
  invalidScreenStateFieldsOf(state).length ? EMPTY_SCREEN_STATE : state as ScreenState

const withTimerState = ({ workoutId, workout, timer }: ScreenState, timerState: TimerState): ScreenState =>
  ({ workoutId, workout, timer, ...timerState })

export const screenWorkoutOf = (workout: LoadableWorkout): ScreenWorkout => ({
  title: workout.title,
  description: workout.description,
  fontSize: workout.font_size,
  showTitle: workout.show_title,
  lineHeight: workout.line_height,
  panelWidth: workout.panel_width
})

export const benchmarkWorkoutOf = (benchmark: Benchmark): LoadableWorkout => ({
  id: null,
  title: benchmark.name,
  description: benchmark.description,
  font_size: null,
  show_title: true,
  line_height: null,
  panel_width: null
})

export const loadScreen = (timer: TimerConfig, workout: LoadableWorkout | null): ScreenCommand => () => ({
  workoutId: workout?.id ?? null,
  workout: workout && screenWorkoutOf(workout),
  timer,
  ...resetTimer()
})

export const startScreen = (leadInSeconds: number): ScreenCommand => (state, nowMs) =>
  withTimerState(state, startTimer(nowMs, leadInSeconds * MS_PER_SECOND))

export const pauseScreen: ScreenCommand = (state, nowMs) => withTimerState(state, pauseTimer(state, nowMs))

export const resumeScreen: ScreenCommand = (state, nowMs) => withTimerState(state, resumeTimer(state, nowMs, RESUME_LEAD_IN_MS))

export const zeroScreen: ScreenCommand = state => withTimerState(state, resetTimer())

export const clearScreen: ScreenCommand = () => EMPTY_SCREEN_STATE

export const isTimerInProgress = (display: TimerDisplay | null) => !!display && display.phase !== 'idle' && !display.finished

export const screenBadgeOf = (status: ScreenStatus, display: TimerDisplay | null): ScreenBadge =>
  display?.finished ? 'finished' : status

export const screenActionsOf = (state: ScreenState, display: TimerDisplay | null): ScreenAction[] => {
  if (!state.timer || !display) return []
  if (state.status === 'idle') return ['start', 'clear']
  if (display.finished) return ['zero', 'clear']
  return [state.status === 'running' ? 'pause' : 'resume', 'zero', 'clear']
}

export const needsConfirmation = (action: ScreenAction, display: TimerDisplay | null) =>
  INTERRUPTING_ACTIONS.includes(action) && isTimerInProgress(display)

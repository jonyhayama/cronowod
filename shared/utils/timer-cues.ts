import type { TimerDisplay, TimerPhase } from './timer-display.ts'

export type TimerCue = 'short' | 'long'

const FINAL_COUNTDOWN_SECONDS = 3

const LONG_CUE_PHASES: TimerPhase[] = ['work', 'rest', 'finished']

const COUNTDOWN_CUE_PHASES: TimerPhase[] = ['lead_in', 'work', 'rest']

const enteredSegment = (previous: TimerDisplay, current: TimerDisplay) =>
  previous.phase !== current.phase || previous.round !== current.round

const tickedIntoFinalCountdown = (previous: TimerDisplay, current: TimerDisplay) =>
  !current.paused
  && current.counting === 'down'
  && COUNTDOWN_CUE_PHASES.includes(current.phase)
  && current.seconds >= 1
  && current.seconds <= FINAL_COUNTDOWN_SECONDS
  && (enteredSegment(previous, current) || previous.seconds !== current.seconds)

export const timerCueOf = (previous: TimerDisplay, current: TimerDisplay): TimerCue | null => {
  if (enteredSegment(previous, current) && LONG_CUE_PHASES.includes(current.phase)) return 'long'
  if (tickedIntoFinalCountdown(previous, current)) return 'short'
  return null
}

import type { TimerDisplay, TimerPhase } from './timer-display.ts'

export type TimerCue = 'short' | 'long'

const FINAL_SECONDS = 3

const LONG_CUE_PHASES: TimerPhase[] = ['work', 'rest', 'finished']

const FINAL_SECONDS_CUE_PHASES: TimerPhase[] = ['lead_in', 'work', 'rest']

const enteredSegment = (previous: TimerDisplay, current: TimerDisplay) =>
  previous.phase !== current.phase || previous.round !== current.round

const isInFinalSeconds = (display: TimerDisplay) =>
  display.secondsLeft !== null && display.secondsLeft >= 1 && display.secondsLeft <= FINAL_SECONDS

const tickedIntoFinalSeconds = (previous: TimerDisplay, current: TimerDisplay) =>
  !current.paused
  && FINAL_SECONDS_CUE_PHASES.includes(current.phase)
  && isInFinalSeconds(current)
  && (enteredSegment(previous, current) || previous.secondsLeft !== current.secondsLeft)

export const timerCueOf = (previous: TimerDisplay, current: TimerDisplay): TimerCue | null => {
  if (enteredSegment(previous, current) && LONG_CUE_PHASES.includes(current.phase)) return 'long'
  if (tickedIntoFinalSeconds(previous, current)) return 'short'
  return null
}

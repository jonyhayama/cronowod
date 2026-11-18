import { timerDisplayOf } from '../../shared/utils/timer-display.ts'
import { startTimer } from '../../shared/utils/timer-state.ts'
import type { TimerConfig } from '../../shared/utils/timer-config.ts'
import type { TimerState } from '../../shared/utils/timer-state.ts'

export const PRESSED_MS = Date.parse('2026-11-18T19:00:00.000Z')
export const LEAD_IN_MS = 10_000
export const GO_MS = PRESSED_MS + LEAD_IN_MS

export const started = startTimer(PRESSED_MS, LEAD_IN_MS)

export const readingsAfter = (timer: TimerConfig, state: TimerState, baseMs: number, offsetsMs: number[]) =>
  offsetsMs.map((offsetMs) => {
    const { phase, round, seconds } = timerDisplayOf(timer, state, baseMs + offsetMs)
    return [phase, round, seconds]
  })

import type { TimerConfig } from '../../shared/utils/timer-config.ts'
import { TIMER_TYPE_LABELS } from './timer-labels.ts'
import { durationTextOf } from './timer-duration.ts'

const detailsOf = (timer: TimerConfig) => {
  switch (timer.type) {
    case 'for_time':
      return timer.capSeconds === undefined ? null : `limite ${durationTextOf(timer.capSeconds)}`
    case 'amrap':
    case 'countdown':
      return durationTextOf(timer.durationSeconds)
    case 'emom':
      return `${timer.rounds} × ${durationTextOf(timer.intervalSeconds)}`
    case 'tabata':
      return `${timer.rounds} × ${durationTextOf(timer.workSeconds)} / ${durationTextOf(timer.restSeconds)}`
  }
}

export const timerSummaryOf = (timer: TimerConfig) =>
  [TIMER_TYPE_LABELS[timer.type], detailsOf(timer)].filter(Boolean).join(' · ')

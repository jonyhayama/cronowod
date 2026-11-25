import type { TimerConfig } from '../../shared/utils/timer-config.ts'
import { TIMER_TYPE_LABELS } from './timer-labels.ts'
import { durationTextOf } from './timer-duration.ts'

const SECONDS_PER_MINUTE = 60

const durationLabelOf = (seconds: number) =>
  seconds > 0 && seconds % SECONDS_PER_MINUTE === 0 ? `${seconds / SECONDS_PER_MINUTE} min` : durationTextOf(seconds)

const eachRoundOf = (timer: TimerConfig) => {
  switch (timer.type) {
    case 'emom':
      return durationLabelOf(timer.intervalSeconds)
    case 'tabata':
      return `${durationLabelOf(timer.workSeconds)} / ${durationLabelOf(timer.restSeconds)}`
    default:
      return null
  }
}

const detailsOf = (timer: TimerConfig, withRounds: boolean) => {
  switch (timer.type) {
    case 'for_time':
      return timer.capSeconds === undefined ? null : `Cap ${durationLabelOf(timer.capSeconds)}`
    case 'amrap':
      return durationLabelOf(timer.durationSeconds)
    case 'emom':
    case 'tabata':
      return withRounds ? `${timer.rounds} x ${eachRoundOf(timer)}` : eachRoundOf(timer)
  }
}

const summaryOf = (timer: TimerConfig, withRounds: boolean) =>
  [timer.name ?? TIMER_TYPE_LABELS[timer.type], detailsOf(timer, withRounds)].filter(Boolean).join(' · ')

export const timerSummaryOf = (timer: TimerConfig) => summaryOf(timer, true)

export const timerSummaryWithoutRoundsOf = (timer: TimerConfig) => summaryOf(timer, false)

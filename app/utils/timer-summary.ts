import type { TimerConfig } from '../../shared/utils/timer-config.ts'
import { TIMER_TYPE_LABELS } from './timer-labels.ts'
import { durationTextOf } from './timer-duration.ts'

const SECONDS_PER_MINUTE = 60

const ROUNDS_SEPARATOR = ' x '

const durationLabelOf = (seconds: number) =>
  seconds > 0 && seconds % SECONDS_PER_MINUTE === 0 ? `${seconds / SECONDS_PER_MINUTE} min` : durationTextOf(seconds)

const roundsLabelOf = (rounds: number, eachRound: string) => [rounds, eachRound].join(ROUNDS_SEPARATOR)

const detailsOf = (timer: TimerConfig) => {
  switch (timer.type) {
    case 'for_time':
      return timer.capSeconds === undefined ? null : `Cap ${durationLabelOf(timer.capSeconds)}`
    case 'amrap':
      return durationLabelOf(timer.durationSeconds)
    case 'emom':
      return roundsLabelOf(timer.rounds, durationLabelOf(timer.intervalSeconds))
    case 'tabata':
      return roundsLabelOf(timer.rounds, `${durationLabelOf(timer.workSeconds)} / ${durationLabelOf(timer.restSeconds)}`)
  }
}

export const timerSummaryOf = (timer: TimerConfig) =>
  [TIMER_TYPE_LABELS[timer.type], detailsOf(timer)].filter(Boolean).join(' · ')

export const tvTimerSummaryOf = (timer: TimerConfig) =>
  timerSummaryOf(timer).split(ROUNDS_SEPARATOR).map(part => part.toUpperCase()).join(ROUNDS_SEPARATOR)

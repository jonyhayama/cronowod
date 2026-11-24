import type { AmrapTimer, CountdownTimer, EmomTimer, ForTimeTimer, TabataTimer, TimerConfig } from './timer-config.ts'

export type TimerSegmentPhase = 'work' | 'rest'

export type TimerCounting = 'up' | 'down'

export interface TimerSegment {
  phase: TimerSegmentPhase
  round: number | null
  durationMs: number
  counting: TimerCounting
}

export const MS_PER_SECOND = 1000

const segmentOf = (phase: TimerSegmentPhase, round: number | null, seconds: number, counting: TimerCounting): TimerSegment => ({
  phase,
  round,
  durationMs: seconds * MS_PER_SECOND,
  counting
})

const roundsOf = (count: number) => Array.from({ length: count }, (_, index) => index + 1)

const countUpSegmentsOf = (endSeconds: number) => [segmentOf('work', null, endSeconds, 'up')]

const forTimeSegmentsOf = (timer: ForTimeTimer) => countUpSegmentsOf(timer.capSeconds ?? Infinity)

const amrapSegmentsOf = (timer: AmrapTimer) => countUpSegmentsOf(timer.durationSeconds)

const countdownSegmentsOf = (timer: CountdownTimer) => [segmentOf('work', null, timer.durationSeconds, 'down')]

const emomSegmentsOf = (timer: EmomTimer) =>
  roundsOf(timer.rounds).map(round => segmentOf('work', round, timer.intervalSeconds, 'down'))

const tabataRoundSegmentsOf = (timer: TabataTimer, round: number) => {
  const work = segmentOf('work', round, timer.workSeconds, 'down')
  const isLastRound = round === timer.rounds
  return isLastRound ? [work] : [work, segmentOf('rest', round, timer.restSeconds, 'down')]
}

const tabataSegmentsOf = (timer: TabataTimer) => roundsOf(timer.rounds).flatMap(round => tabataRoundSegmentsOf(timer, round))

export const timerSegmentsOf = (timer: TimerConfig): TimerSegment[] => {
  switch (timer.type) {
    case 'for_time': return forTimeSegmentsOf(timer)
    case 'amrap': return amrapSegmentsOf(timer)
    case 'countdown': return countdownSegmentsOf(timer)
    case 'emom': return emomSegmentsOf(timer)
    case 'tabata': return tabataSegmentsOf(timer)
  }
}

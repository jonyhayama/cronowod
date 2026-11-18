import type { AmrapTimer, CountdownTimer, ForTimeTimer, TimerConfig } from './timer-config.ts'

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

const forTimeSegmentsOf = (timer: ForTimeTimer) => [segmentOf('work', null, timer.capSeconds ?? Infinity, 'up')]

const durationSegmentsOf = (timer: AmrapTimer | CountdownTimer) => [segmentOf('work', null, timer.durationSeconds, 'down')]

export const timerSegmentsOf = (timer: TimerConfig): TimerSegment[] => {
  switch (timer.type) {
    case 'for_time': return forTimeSegmentsOf(timer)
    case 'amrap':
    case 'countdown': return durationSegmentsOf(timer)
  }
}

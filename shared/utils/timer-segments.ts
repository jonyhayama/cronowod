import type { CountdownTimer, TimerConfig } from './timer-config.ts'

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

const countdownSegmentsOf = (timer: CountdownTimer) => [segmentOf('work', null, timer.durationSeconds, 'down')]

export const timerSegmentsOf = (timer: TimerConfig): TimerSegment[] => {
  switch (timer.type) {
    case 'countdown': return countdownSegmentsOf(timer)
  }
}

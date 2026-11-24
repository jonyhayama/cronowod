import { MS_PER_SECOND, timerSegmentsOf } from './timer-segments.ts'
import { timerElapsedMsOf, timerLeadInMsOf } from './timer-state.ts'
import type { TimerConfig } from './timer-config.ts'
import type { TimerCounting, TimerSegment } from './timer-segments.ts'
import type { TimerState } from './timer-state.ts'

export type TimerPhase = 'idle' | 'lead_in' | 'work' | 'rest' | 'finished'

export interface TimerDisplay {
  phase: TimerPhase
  round: number | null
  totalRounds: number | null
  seconds: number
  secondsLeft: number | null
  counting: TimerCounting
  paused: boolean
  finished: boolean
}

interface PlacedSegment extends TimerSegment {
  startMs: number
  endMs: number
}

const secondsLeftOf = (ms: number) => Math.ceil(ms / MS_PER_SECOND)

const secondsElapsedOf = (ms: number) => Math.floor(ms / MS_PER_SECOND)

const placedSegmentsOf = (segments: TimerSegment[]) => segments.reduce<PlacedSegment[]>((placed, segment) => {
  const startMs = placed.at(-1)?.endMs ?? 0
  return [...placed, { ...segment, startMs, endMs: startMs + segment.durationMs }]
}, [])

const segmentAt = (segments: PlacedSegment[], elapsedMs: number) => segments.find(segment => elapsedMs < segment.endMs)

const segmentSecondsAt = (segment: PlacedSegment, elapsedMs: number) => segment.counting === 'down'
  ? secondsLeftOf(segment.endMs - elapsedMs)
  : secondsElapsedOf(elapsedMs - segment.startMs)

const segmentSecondsLeftAt = (segment: PlacedSegment, elapsedMs: number) => Number.isFinite(segment.endMs)
  ? secondsLeftOf(segment.endMs - elapsedMs)
  : null

const segmentDisplayOf = (segments: PlacedSegment[], segment: PlacedSegment, elapsedMs: number, paused: boolean): TimerDisplay => ({
  phase: segment.phase,
  round: segment.round,
  totalRounds: segments.at(-1)!.round,
  seconds: segmentSecondsAt(segment, elapsedMs),
  secondsLeft: segmentSecondsLeftAt(segment, elapsedMs),
  counting: segment.counting,
  paused,
  finished: false
})

const idleDisplayOf = (segments: PlacedSegment[]): TimerDisplay => ({
  ...segmentDisplayOf(segments, segments[0]!, 0, false),
  phase: 'idle'
})

const leadInDisplayOf = (segments: PlacedSegment[], elapsedMs: number, leadInMs: number): TimerDisplay => ({
  ...segmentDisplayOf(segments, segmentAt(segments, elapsedMs) ?? segments.at(-1)!, elapsedMs, false),
  phase: 'lead_in',
  seconds: secondsLeftOf(leadInMs),
  secondsLeft: secondsLeftOf(leadInMs),
  counting: 'down'
})

const finishedDisplayOf = (segments: PlacedSegment[], paused: boolean): TimerDisplay => {
  const lastSegment = segments.at(-1)!
  return { ...segmentDisplayOf(segments, lastSegment, lastSegment.endMs, paused), phase: 'finished', finished: true }
}

const runDisplayOf = (segments: PlacedSegment[], elapsedMs: number, paused: boolean) => {
  const segment = segmentAt(segments, elapsedMs)
  return segment ? segmentDisplayOf(segments, segment, elapsedMs, paused) : finishedDisplayOf(segments, paused)
}

export const sameTimerDisplay = (first: TimerDisplay, second: TimerDisplay) =>
  (Object.keys(first) as (keyof TimerDisplay)[]).every(field => first[field] === second[field])

export const timerDisplayOf = (timer: TimerConfig, state: TimerState, nowMs: number): TimerDisplay => {
  const segments = placedSegmentsOf(timerSegmentsOf(timer))
  const elapsedMs = timerElapsedMsOf(state, nowMs)
  const leadInMs = timerLeadInMsOf(state, nowMs)
  if (state.status === 'idle') return idleDisplayOf(segments)
  if (leadInMs > 0) return leadInDisplayOf(segments, elapsedMs, leadInMs)
  return runDisplayOf(segments, elapsedMs, state.status === 'paused')
}

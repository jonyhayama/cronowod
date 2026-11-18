export interface IdleTimerState {
  status: 'idle'
}

export interface RunningTimerState {
  status: 'running'
  startsAt: string
  pausedElapsedMs: number
}

export interface PausedTimerState {
  status: 'paused'
  pausedElapsedMs: number
}

export type TimerState = IdleTimerState | RunningTimerState | PausedTimerState

const isoAt = (ms: number) => new Date(ms).toISOString()

const startsAtMsOf = (state: RunningTimerState) => Date.parse(state.startsAt)

export const timerElapsedMsOf = (state: TimerState, nowMs: number) => {
  switch (state.status) {
    case 'idle': return 0
    case 'paused': return state.pausedElapsedMs
    case 'running': return state.pausedElapsedMs + Math.max(0, nowMs - startsAtMsOf(state))
  }
}

export const timerLeadInMsOf = (state: TimerState, nowMs: number) =>
  state.status === 'running' ? Math.max(0, startsAtMsOf(state) - nowMs) : 0

export const startTimer = (nowMs: number, leadInMs: number): RunningTimerState => ({
  status: 'running',
  startsAt: isoAt(nowMs + leadInMs),
  pausedElapsedMs: 0
})

export const pauseTimer = (state: TimerState, nowMs: number): TimerState => state.status === 'running'
  ? { status: 'paused', pausedElapsedMs: timerElapsedMsOf(state, nowMs) }
  : state

export const resumeTimer = (state: TimerState, nowMs: number, leadInMs: number): TimerState => state.status === 'paused'
  ? { status: 'running', startsAt: isoAt(nowMs + leadInMs), pausedElapsedMs: state.pausedElapsedMs }
  : state

export const resetTimer = (): IdleTimerState => ({ status: 'idle' })

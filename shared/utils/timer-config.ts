export interface CountdownTimer {
  type: 'countdown'
  durationSeconds: number
}

export type TimerConfig = CountdownTimer

export type TimerType = TimerConfig['type']

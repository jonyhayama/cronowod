export interface ForTimeTimer {
  type: 'for_time'
  capSeconds?: number
}

export interface AmrapTimer {
  type: 'amrap'
  durationSeconds: number
}

export interface CountdownTimer {
  type: 'countdown'
  durationSeconds: number
}

export type TimerConfig = ForTimeTimer | AmrapTimer | CountdownTimer

export type TimerType = TimerConfig['type']

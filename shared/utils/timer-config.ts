export interface ForTimeTimer {
  type: 'for_time'
  capSeconds?: number
}

export interface AmrapTimer {
  type: 'amrap'
  durationSeconds: number
}

export interface EmomTimer {
  type: 'emom'
  rounds: number
  intervalSeconds: number
}

export interface TabataTimer {
  type: 'tabata'
  rounds: number
  workSeconds: number
  restSeconds: number
}

export interface CountdownTimer {
  type: 'countdown'
  durationSeconds: number
}

export type TimerConfig = ForTimeTimer | AmrapTimer | EmomTimer | TabataTimer | CountdownTimer

export type TimerType = TimerConfig['type']

export const DEFAULT_TABATA_TIMER: TabataTimer = { type: 'tabata', rounds: 8, workSeconds: 20, restSeconds: 10 }

export const DEFAULT_EMOM_INTERVAL_SECONDS = 60

interface BaseTimer {
  name?: string
}

export interface ForTimeTimer extends BaseTimer {
  type: 'for_time'
  capSeconds?: number
}

export interface AmrapTimer extends BaseTimer {
  type: 'amrap'
  durationSeconds: number
}

export interface EmomTimer extends BaseTimer {
  type: 'emom'
  rounds: number
  intervalSeconds: number
}

export interface TabataTimer extends BaseTimer {
  type: 'tabata'
  rounds: number
  workSeconds: number
  restSeconds: number
}

export type TimerConfig = ForTimeTimer | AmrapTimer | EmomTimer | TabataTimer

export type TimerType = TimerConfig['type']

export const DEFAULT_TABATA_TIMER: TabataTimer = { type: 'tabata', rounds: 8, workSeconds: 20, restSeconds: 10 }

export const DEFAULT_EMOM_TIMER: EmomTimer = { type: 'emom', rounds: 10, intervalSeconds: 60 }

export const TIMER_TYPE_LABELS: Record<TimerType, string> = {
  for_time: 'For Time',
  amrap: 'AMRAP',
  emom: 'EMOM',
  tabata: 'Tabata'
}

const TIMER_PHASE_LABELS: Record<TimerPhase, string | null> = {
  idle: 'Aguardando',
  lead_in: 'Prepare-se',
  work: null,
  rest: 'Descanso',
  finished: 'Fim'
}

const PAUSED_LABEL = 'Pausado'

export const timerRoundLabelOf = (display: TimerDisplay) =>
  display.round === null ? null : `Rodada ${display.round}/${display.totalRounds}`

export const timerPhaseLabelOf = (display: TimerDisplay) =>
  display.paused && !display.finished ? PAUSED_LABEL : TIMER_PHASE_LABELS[display.phase]

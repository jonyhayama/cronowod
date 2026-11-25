import assert from 'node:assert/strict'
import { test } from 'node:test'
import { timerPhaseLabelOf, timerRoundLabelOf } from '../../app/utils/timer-labels.ts'
import type { TimerDisplay } from '../../shared/utils/timer-display.ts'

const restDisplay: TimerDisplay = {
  phase: 'rest',
  round: 2,
  totalRounds: 8,
  seconds: 7,
  secondsLeft: 7,
  paused: false,
  finished: false
}

test('names the round out of the total rounds', () => {
  assert.equal(timerRoundLabelOf(restDisplay), 'Rodada 2/8')
})

test('has no round label for a timer without rounds', () => {
  assert.equal(timerRoundLabelOf({ ...restDisplay, round: null, totalRounds: null }), null)
})

test('names each phase in Portuguese except work, which has no label', () => {
  const phases = ['idle', 'lead_in', 'work', 'rest', 'finished'] as const
  assert.deepEqual(phases.map(phase => timerPhaseLabelOf({ ...restDisplay, phase })), ['Aguardando', 'Prepare-se', null, 'Descanso', 'Fim'])
})

test('says the timer is paused instead of naming the phase', () => {
  assert.equal(timerPhaseLabelOf({ ...restDisplay, paused: true }), 'Pausado')
})

test('still says the timer finished when it is paused after the finish', () => {
  assert.equal(timerPhaseLabelOf({ ...restDisplay, phase: 'finished', finished: true, paused: true }), 'Fim')
})

test('still says a running work phase is paused', () => {
  assert.equal(timerPhaseLabelOf({ ...restDisplay, phase: 'work', paused: true }), 'Pausado')
})

import assert from 'node:assert/strict'
import { test } from 'node:test'
import { formatTimerSeconds, timerDigitsOf } from '../../app/utils/timer-format.ts'
import type { TimerDisplay } from '../../shared/utils/timer-display.ts'

const workDisplay: TimerDisplay = {
  phase: 'work',
  round: null,
  totalRounds: null,
  seconds: 754,
  secondsLeft: 754,
  counting: 'down',
  paused: false,
  finished: false
}

test('formats seconds as zero-padded minutes and seconds', () => {
  assert.deepEqual([0, 9, 60, 599, 3_599].map(formatTimerSeconds), ['00:00', '00:09', '01:00', '09:59', '59:59'])
})

test('keeps counting minutes past an hour', () => {
  assert.equal(formatTimerSeconds(5_400), '90:00')
})

test('shows the bare seconds during the lead-in', () => {
  assert.equal(timerDigitsOf({ ...workDisplay, phase: 'lead_in', seconds: 10 }), '10')
})

test('shows minutes and seconds outside the lead-in', () => {
  assert.equal(timerDigitsOf(workDisplay), '12:34')
})

import assert from 'node:assert/strict'
import { test } from 'node:test'
import { DEFAULT_TABATA_TIMER } from '../../shared/utils/timer-config.ts'
import { timerDisplayOf } from '../../shared/utils/timer-display.ts'
import { pauseTimer, resetTimer, resumeTimer } from '../../shared/utils/timer-state.ts'
import { GO_MS, readingsAfter, started } from './timer-fixtures.ts'
import type { TabataTimer } from '../../shared/utils/timer-config.ts'

const tabata: TabataTimer = { type: 'tabata', rounds: 3, workSeconds: 20, restSeconds: 10 }

const pausedInRound2RestWith4000msLeft = pauseTimer(started, GO_MS + 56_000)
const RESUMED_MS = GO_MS + 600_000

test('defaults to 8 rounds of 20 seconds of work and 10 seconds of rest', () => {
  assert.deepEqual(DEFAULT_TABATA_TIMER, { type: 'tabata', rounds: 8, workSeconds: 20, restSeconds: 10 })
})

test('shows the first round and a full work interval while idle', () => {
  assert.deepEqual(timerDisplayOf(tabata, resetTimer(), GO_MS), {
    phase: 'idle',
    round: 1,
    totalRounds: 3,
    seconds: 20,
    secondsLeft: 20,
    paused: false,
    finished: false
  })
})

test('shows the first round coming up during the lead-in', () => {
  assert.deepEqual(readingsAfter(tabata, started, GO_MS, [-10_000, -1]), [
    ['lead_in', 1, 10],
    ['lead_in', 1, 1]
  ])
})

test('alternates work and rest within a round, each switching at the instant the other ends', () => {
  assert.deepEqual(readingsAfter(tabata, started, GO_MS, [0, 17_000, 19_999, 20_000, 27_000, 29_999, 30_000]), [
    ['work', 1, 20],
    ['work', 1, 3],
    ['work', 1, 1],
    ['rest', 1, 10],
    ['rest', 1, 3],
    ['rest', 1, 1],
    ['work', 2, 20]
  ])
})

test('shows a rest interval in full at the instant it starts', () => {
  assert.deepEqual(timerDisplayOf(tabata, started, GO_MS + 20_000), {
    phase: 'rest',
    round: 1,
    totalRounds: 3,
    seconds: 10,
    secondsLeft: 10,
    paused: false,
    finished: false
  })
})

test('rests after the last round too, and finishes at the instant that rest ends', () => {
  assert.deepEqual(readingsAfter(tabata, started, GO_MS, [50_000, 60_000, 79_999, 80_000, 87_000, 89_999]), [
    ['rest', 2, 10],
    ['work', 3, 20],
    ['work', 3, 1],
    ['rest', 3, 10],
    ['rest', 3, 3],
    ['rest', 3, 1]
  ])
  assert.deepEqual(timerDisplayOf(tabata, started, GO_MS + 90_000), {
    phase: 'finished',
    round: 3,
    totalRounds: 3,
    seconds: 0,
    secondsLeft: 0,
    paused: false,
    finished: true
  })
})

test('finishes the default Tabata after 4 minutes', () => {
  assert.deepEqual(readingsAfter(DEFAULT_TABATA_TIMER, started, GO_MS, [229_999, 230_000, 239_999, 240_000]), [
    ['work', 8, 1],
    ['rest', 8, 10],
    ['rest', 8, 1],
    ['finished', 8, 0]
  ])
})

test('freezes the rest and the time left in it while paused', () => {
  assert.deepEqual(timerDisplayOf(tabata, pausedInRound2RestWith4000msLeft, RESUMED_MS), {
    phase: 'rest',
    round: 2,
    totalRounds: 3,
    seconds: 4,
    secondsLeft: 4,
    paused: true,
    finished: false
  })
})

test('continues the paused rest after resuming and then starts the next round', () => {
  const resumed = resumeTimer(pausedInRound2RestWith4000msLeft, RESUMED_MS, 0)
  assert.deepEqual(readingsAfter(tabata, resumed, RESUMED_MS, [0, 1_000, 3_999, 4_000]), [
    ['rest', 2, 4],
    ['rest', 2, 3],
    ['rest', 2, 1],
    ['work', 3, 20]
  ])
})

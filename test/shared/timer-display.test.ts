import assert from 'node:assert/strict'
import { test } from 'node:test'
import { sameTimerDisplay, timerDisplayOf } from '../../shared/utils/timer-display.ts'
import { GO_MS, started } from './timer-fixtures.ts'
import type { TimerConfig } from '../../shared/utils/timer-config.ts'

const emom: TimerConfig = { type: 'emom', rounds: 3, intervalSeconds: 60 }
const cappedForTime: TimerConfig = { type: 'for_time', capSeconds: 600 }

test('treats displays computed within the same second as the same display', () => {
  assert.equal(sameTimerDisplay(timerDisplayOf(emom, started, GO_MS + 1_000), timerDisplayOf(emom, started, GO_MS + 1_999)), true)
})

test('treats displays a second apart as different displays', () => {
  assert.equal(sameTimerDisplay(timerDisplayOf(emom, started, GO_MS + 1_999), timerDisplayOf(emom, started, GO_MS + 2_000)), false)
})

test('treats displays of a timer counting up to an end within the same second as the same display', () => {
  assert.equal(sameTimerDisplay(timerDisplayOf(cappedForTime, started, GO_MS + 1_000), timerDisplayOf(cappedForTime, started, GO_MS + 1_999)), true)
})

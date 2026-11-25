import assert from 'node:assert/strict'
import { test } from 'node:test'
import { timerDigitsSizeCssOf } from '../../app/utils/timer-digits-size.ts'

test('sizes the digits of a timer alone on the TV by its whole width, up to half its height', () => {
  assert.equal(timerDigitsSizeCssOf(null), 'min(31 * var(--tv-w), 50 * var(--tv-h))')
})

test('sizes the digits beside a default 40% panel at 18.5% of the TV width', () => {
  assert.equal(timerDigitsSizeCssOf(40), 'min(18.5 * var(--tv-w), 50 * var(--tv-h))')
})

test('scales the digits with the timer side as the panel narrows or widens', () => {
  assert.deepEqual(
    [timerDigitsSizeCssOf(30), timerDigitsSizeCssOf(55)],
    ['min(21.583333333333332 * var(--tv-w), 50 * var(--tv-h))', 'min(13.875 * var(--tv-w), 50 * var(--tv-h))']
  )
})

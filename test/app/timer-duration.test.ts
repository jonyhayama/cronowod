import assert from 'node:assert/strict'
import { test } from 'node:test'
import { durationTextOf, secondsOfDurationText } from '../../app/utils/timer-duration.ts'

test('writes seconds as minutes and two-digit seconds', () => {
  assert.deepEqual([0, 10, 20, 60, 90, 1_200, 14_400].map(durationTextOf), ['0:00', '0:10', '0:20', '1:00', '1:30', '20:00', '240:00'])
})

test('reads minutes and seconds as seconds', () => {
  assert.deepEqual(['0:20', '1:30', '01:00', '20:00', '240:00', ' 5:00 '].map(secondsOfDurationText), [20, 90, 60, 1_200, 14_400, 300])
})

test('reads a duration without the minutes and seconds shape as nothing', () => {
  assert.deepEqual(['', '90', '1:5', '1:60', '-1:00', '1:30:00', 'abc', '1,5'].map(secondsOfDurationText), Array(8).fill(null))
})

test('reads back the text it wrote', () => {
  assert.deepEqual([0, 59, 61, 3_599, 14_400].map(seconds => secondsOfDurationText(durationTextOf(seconds))), [0, 59, 61, 3_599, 14_400])
})

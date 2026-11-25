import assert from 'node:assert/strict'
import { test } from 'node:test'
import { WORKOUT_LINE_HEIGHT_CASES } from './workout-line-height-cases.ts'
import { isWorkoutLineHeight, isWorkoutLineHeightChoice } from '../../shared/utils/workout-line-height.ts'

for (const { name, lineHeight, valid } of WORKOUT_LINE_HEIGHT_CASES) {
  test(`${valid ? 'accepts' : 'rejects'} ${name}`, () => {
    assert.equal(isWorkoutLineHeightChoice(lineHeight), valid)
  })
}

test('counts no line height as a choice of the default spacing, but not as a line height', () => {
  assert.deepEqual([isWorkoutLineHeightChoice(null), isWorkoutLineHeight(null)], [true, false])
})

test('rejects line heights that are not finite numbers', () => {
  assert.deepEqual(
    ['1.4', Number.NaN, Number.POSITIVE_INFINITY, undefined].map(isWorkoutLineHeightChoice),
    [false, false, false, false]
  )
})

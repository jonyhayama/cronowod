import assert from 'node:assert/strict'
import { test } from 'node:test'
import { WORKOUT_FONT_SIZE_CASES } from './workout-font-size-cases.ts'
import { isWorkoutFontSize, isWorkoutFontSizeChoice } from '../../shared/utils/workout-font-size.ts'

for (const { name, fontSize, valid } of WORKOUT_FONT_SIZE_CASES) {
  test(`${valid ? 'accepts' : 'rejects'} ${name}`, () => {
    assert.equal(isWorkoutFontSizeChoice(fontSize), valid)
  })
}

test('counts no text size as a choice to fit the text, but not as a size', () => {
  assert.deepEqual([isWorkoutFontSizeChoice(null), isWorkoutFontSize(null)], [true, false])
})

test('rejects text sizes that are not finite numbers', () => {
  assert.deepEqual(
    ['7.5', Number.NaN, Number.POSITIVE_INFINITY, undefined].map(isWorkoutFontSizeChoice),
    [false, false, false, false]
  )
})

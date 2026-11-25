import assert from 'node:assert/strict'
import { test } from 'node:test'
import { WORKOUT_PANEL_WIDTH_CASES } from './workout-panel-width-cases.ts'
import { isWorkoutPanelWidth, isWorkoutPanelWidthChoice } from '../../shared/utils/workout-panel-width.ts'

for (const { name, panelWidth, valid } of WORKOUT_PANEL_WIDTH_CASES) {
  test(`${valid ? 'accepts' : 'rejects'} ${name}`, () => {
    assert.equal(isWorkoutPanelWidthChoice(panelWidth), valid)
  })
}

test('counts no panel width as a choice of the default width, but not as a panel width', () => {
  assert.deepEqual([isWorkoutPanelWidthChoice(null), isWorkoutPanelWidth(null)], [true, false])
})

test('rejects panel widths that are not finite numbers', () => {
  assert.deepEqual(
    ['40', Number.NaN, Number.POSITIVE_INFINITY, undefined].map(isWorkoutPanelWidthChoice),
    [false, false, false, false]
  )
})

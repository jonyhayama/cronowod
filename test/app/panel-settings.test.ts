import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  LINE_HEIGHT_SETTING,
  lineHeightOf,
  PANEL_WIDTH_SETTING,
  panelWidthOf,
  settingValueOf,
  showsTitle,
  steppedChoiceOf
} from '../../app/utils/panel-settings.ts'

const WORKOUT = { title: 'Fran', description: '21-15-9' }

test('spaces the workout lines from 1.1 to 1.8 in steps of 0.1, at 1.4 by default', () => {
  assert.deepEqual([LINE_HEIGHT_SETTING.range, LINE_HEIGHT_SETTING.defaultValue], [{ min: 1.1, max: 1.8, step: 0.1 }, 1.4])
})

test('widens the workout panel from 30% to 55% in steps of 5%, at 40% by default', () => {
  assert.deepEqual([PANEL_WIDTH_SETTING.range, PANEL_WIDTH_SETTING.defaultValue], [{ min: 30, max: 55, step: 5 }, 40])
})

test('labels a line height with one decimal and a panel width in percent', () => {
  assert.deepEqual([LINE_HEIGHT_SETTING.labelOf(1.4), LINE_HEIGHT_SETTING.labelOf(1.25), PANEL_WIDTH_SETTING.labelOf(45)], ['1,4', '1,3', '45%'])
})

test('shows the default for no choice and the choice otherwise', () => {
  assert.deepEqual(
    [settingValueOf(LINE_HEIGHT_SETTING, null), settingValueOf(LINE_HEIGHT_SETTING, undefined), settingValueOf(LINE_HEIGHT_SETTING, 1.7)],
    [1.4, 1.4, 1.7]
  )
})

test('steps a setting from its default to a chosen value', () => {
  assert.deepEqual([steppedChoiceOf(LINE_HEIGHT_SETTING, null, 1), steppedChoiceOf(PANEL_WIDTH_SETTING, null, -1)], [1.5, 35])
})

test('steps a setting back to its default as no choice', () => {
  assert.deepEqual([steppedChoiceOf(LINE_HEIGHT_SETTING, 1.5, -1), steppedChoiceOf(PANEL_WIDTH_SETTING, 35, 1)], [null, null])
})

test('keeps a stepped setting within its range', () => {
  assert.deepEqual(
    [steppedChoiceOf(LINE_HEIGHT_SETTING, 1.8, 1), steppedChoiceOf(LINE_HEIGHT_SETTING, 1.1, -1), steppedChoiceOf(PANEL_WIDTH_SETTING, 55, 1), steppedChoiceOf(PANEL_WIDTH_SETTING, 30, -1)],
    [1.8, 1.1, 55, 30]
  )
})

test('shows a snapshot from before workouts had panel settings with its title, at the default line height and panel width', () => {
  assert.deepEqual([showsTitle(WORKOUT), lineHeightOf(WORKOUT), panelWidthOf(WORKOUT)], [true, 1.4, 40])
})

test('shows a snapshot with the panel settings a coach chose', () => {
  const workout = { ...WORKOUT, showTitle: false, lineHeight: 1.2, panelWidth: 50 }

  assert.deepEqual([showsTitle(workout), lineHeightOf(workout), panelWidthOf(workout)], [false, 1.2, 50])
})

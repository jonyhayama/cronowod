import { DEFAULT_WORKOUT_LINE_HEIGHT, MAX_WORKOUT_LINE_HEIGHT, MIN_WORKOUT_LINE_HEIGHT, WORKOUT_LINE_HEIGHT_STEP } from '../../shared/utils/workout-line-height.ts'
import { DEFAULT_WORKOUT_PANEL_WIDTH, MAX_WORKOUT_PANEL_WIDTH, MIN_WORKOUT_PANEL_WIDTH, WORKOUT_PANEL_WIDTH_STEP } from '../../shared/utils/workout-panel-width.ts'
import { steppedSize } from './font-size-fit.ts'
import type { SizeRange } from './font-size-fit.ts'
import type { ScreenWorkout } from './screen-state.ts'

export interface SteppedSetting {
  range: SizeRange
  defaultValue: number
  labelOf: (value: number) => string
}

const LINE_HEIGHT_FORMAT = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })

export const LINE_HEIGHT_SETTING: SteppedSetting = {
  range: { min: MIN_WORKOUT_LINE_HEIGHT, max: MAX_WORKOUT_LINE_HEIGHT, step: WORKOUT_LINE_HEIGHT_STEP },
  defaultValue: DEFAULT_WORKOUT_LINE_HEIGHT,
  labelOf: lineHeight => LINE_HEIGHT_FORMAT.format(lineHeight)
}

export const PANEL_WIDTH_SETTING: SteppedSetting = {
  range: { min: MIN_WORKOUT_PANEL_WIDTH, max: MAX_WORKOUT_PANEL_WIDTH, step: WORKOUT_PANEL_WIDTH_STEP },
  defaultValue: DEFAULT_WORKOUT_PANEL_WIDTH,
  labelOf: panelWidth => `${panelWidth}%`
}

export const settingValueOf = (setting: SteppedSetting, choice: number | null | undefined) => choice ?? setting.defaultValue

export const steppedChoiceOf = (setting: SteppedSetting, choice: number | null, steps: number) => {
  const value = steppedSize(setting.range, settingValueOf(setting, choice), steps)
  return value === setting.defaultValue ? null : value
}

export const showsTitle = (workout: ScreenWorkout) => workout.showTitle ?? true

export const lineHeightOf = (workout: ScreenWorkout) => settingValueOf(LINE_HEIGHT_SETTING, workout.lineHeight)

export const panelWidthOf = (workout: ScreenWorkout) => settingValueOf(PANEL_WIDTH_SETTING, workout.panelWidth)

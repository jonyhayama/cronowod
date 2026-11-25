import { DEFAULT_WORKOUT_PANEL_WIDTH } from '../../shared/utils/workout-panel-width.ts'

const FULL_WIDTH = 100
const DIGITS_SIZE_ALONE = 31
const DIGITS_SIZE_BESIDE_DEFAULT_PANEL = 18.5
const MAX_DIGITS_SIZE_IN_TV_HEIGHTS = 50

const timerWidthBeside = (panelWidth: number) => FULL_WIDTH - panelWidth

const digitsSizeBeside = (panelWidth: number) =>
  DIGITS_SIZE_BESIDE_DEFAULT_PANEL * timerWidthBeside(panelWidth) / timerWidthBeside(DEFAULT_WORKOUT_PANEL_WIDTH)

export const timerDigitsSizeCssOf = (panelWidth: number | null) => {
  const size = panelWidth === null ? DIGITS_SIZE_ALONE : digitsSizeBeside(panelWidth)
  return `min(${size} * var(--tv-w), ${MAX_DIGITS_SIZE_IN_TV_HEIGHTS} * var(--tv-h))`
}

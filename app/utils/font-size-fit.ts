import { MAX_WORKOUT_FONT_SIZE, MIN_WORKOUT_FONT_SIZE, WORKOUT_FONT_SIZE_STEP } from '../../shared/utils/workout-font-size.ts'

export interface SizeRange {
  min: number
  max: number
  step: number
}

export const WORKOUT_FONT_SIZE_RANGE: SizeRange = {
  min: MIN_WORKOUT_FONT_SIZE,
  max: MAX_WORKOUT_FONT_SIZE,
  step: WORKOUT_FONT_SIZE_STEP
}

const sizeAt = (range: SizeRange, index: number) => range.min + index * range.step

const stepCountOf = (range: SizeRange) => Math.round((range.max - range.min) / range.step)

const largestFittingIndex = (range: SizeRange, fits: (size: number) => boolean, lowest: number, highest: number): number => {
  if (lowest >= highest) return lowest
  const middle = Math.ceil((lowest + highest) / 2)
  return fits(sizeAt(range, middle))
    ? largestFittingIndex(range, fits, middle, highest)
    : largestFittingIndex(range, fits, lowest, middle - 1)
}

export const largestFittingSize = (range: SizeRange, fits: (size: number) => boolean) =>
  sizeAt(range, largestFittingIndex(range, fits, 0, stepCountOf(range)))

const SIGNIFICANT_DIGITS = 12

const withoutFloatError = (value: number) => Number(value.toPrecision(SIGNIFICANT_DIGITS))

export const steppedSize = (range: SizeRange, size: number, steps: number) =>
  Math.min(range.max, Math.max(range.min, withoutFloatError(size + steps * range.step)))

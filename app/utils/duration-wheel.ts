import { MAX_TIMER_SECONDS } from '../../shared/utils/timer-validation.ts'
import { steppedSize } from './font-size-fit.ts'
import type { SizeRange } from './font-size-fit.ts'
import { durationTextOf, secondsOfDurationText } from './timer-duration.ts'

export interface DurationParts {
  minutes: number
  seconds: number
}

export interface WheelColumn {
  range: SizeRange
  label: string
  caption: string
  rowLabelOf: (value: number) => string
  valueTextOf: (value: number) => string
}

const SECONDS_PER_MINUTE = 60
const PAGE_STEPS = 10

const countTextOf = (count: number, singular: string, plural: string) => `${count} ${count === 1 ? singular : plural}`

export const MINUTES_COLUMN: WheelColumn = {
  range: { min: 0, max: MAX_TIMER_SECONDS / SECONDS_PER_MINUTE, step: 1 },
  label: 'Minutos',
  caption: 'min',
  rowLabelOf: String,
  valueTextOf: minutes => countTextOf(minutes, 'minuto', 'minutos')
}

export const SECONDS_COLUMN: WheelColumn = {
  range: { min: 0, max: SECONDS_PER_MINUTE - 1, step: 1 },
  label: 'Segundos',
  caption: 'seg',
  rowLabelOf: seconds => String(seconds).padStart(2, '0'),
  valueTextOf: seconds => countTextOf(seconds, 'segundo', 'segundos')
}

export const durationPartsOf = (text: string): DurationParts => {
  const totalSeconds = secondsOfDurationText(text) ?? 0
  return { minutes: Math.floor(totalSeconds / SECONDS_PER_MINUTE), seconds: totalSeconds % SECONDS_PER_MINUTE }
}

export const durationTextOfParts = ({ minutes, seconds }: DurationParts) => durationTextOf(minutes * SECONDS_PER_MINUTE + seconds)

export const wheelValuesOf = ({ min, max, step }: SizeRange) =>
  Array.from({ length: Math.round((max - min) / step) + 1 }, (_, index) => min + index * step)

const STEPS_BY_KEY: Partial<Record<string, number>> = {
  ArrowUp: 1,
  ArrowDown: -1,
  PageUp: PAGE_STEPS,
  PageDown: -PAGE_STEPS
}

export const wheelValueAfterKey = (range: SizeRange, value: number, key: string) => {
  if (key === 'Home') return range.min
  if (key === 'End') return range.max
  const steps = STEPS_BY_KEY[key]
  return steps === undefined ? null : steppedSize(range, value, steps)
}

export const wheelValueAtScroll = (range: SizeRange, scrollTop: number, rowHeight: number) =>
  steppedSize(range, range.min, Math.round(scrollTop / rowHeight))

export const scrollTopOfWheelValue = (range: SizeRange, value: number, rowHeight: number) =>
  ((value - range.min) / range.step) * rowHeight

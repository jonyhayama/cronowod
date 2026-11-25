import { DEFAULT_WORKOUT_LINE_HEIGHT, MAX_WORKOUT_LINE_HEIGHT, MIN_WORKOUT_LINE_HEIGHT } from '../../shared/utils/workout-line-height.ts'

export interface WorkoutLineHeightCase {
  name: string
  lineHeight: number | null
  valid: boolean
}

export const WORKOUT_LINE_HEIGHT_CASES: WorkoutLineHeightCase[] = [
  { name: 'no line height, so the text keeps the default spacing', lineHeight: null, valid: true },
  { name: 'the tightest line height', lineHeight: MIN_WORKOUT_LINE_HEIGHT, valid: true },
  { name: 'the loosest line height', lineHeight: MAX_WORKOUT_LINE_HEIGHT, valid: true },
  { name: 'the default line height written out', lineHeight: DEFAULT_WORKOUT_LINE_HEIGHT, valid: true },
  { name: 'a line height between steps', lineHeight: 1.25, valid: true },
  { name: 'a line height just below the tightest', lineHeight: 1.09, valid: false },
  { name: 'a line height just above the loosest', lineHeight: 1.81, valid: false },
  { name: 'a line height of zero', lineHeight: 0, valid: false },
  { name: 'a negative line height', lineHeight: -1.4, valid: false }
]

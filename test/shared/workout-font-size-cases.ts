import { MAX_WORKOUT_FONT_SIZE, MIN_WORKOUT_FONT_SIZE } from '../../shared/utils/workout-font-size.ts'

export interface WorkoutFontSizeCase {
  name: string
  fontSize: number | null
  valid: boolean
}

export const WORKOUT_FONT_SIZE_CASES: WorkoutFontSizeCase[] = [
  { name: 'no text size, so the text fits the panel by itself', fontSize: null, valid: true },
  { name: 'the smallest text size', fontSize: MIN_WORKOUT_FONT_SIZE, valid: true },
  { name: 'the largest text size', fontSize: MAX_WORKOUT_FONT_SIZE, valid: true },
  { name: 'a text size on a half step', fontSize: 7.5, valid: true },
  { name: 'a text size between steps', fontSize: 7.25, valid: true },
  { name: 'a text size just below the smallest', fontSize: 1.99, valid: false },
  { name: 'a text size just above the largest', fontSize: 12.01, valid: false },
  { name: 'a text size of zero', fontSize: 0, valid: false },
  { name: 'a negative text size', fontSize: -6, valid: false }
]

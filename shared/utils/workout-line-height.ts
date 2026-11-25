export const MIN_WORKOUT_LINE_HEIGHT = 1.1
export const MAX_WORKOUT_LINE_HEIGHT = 1.8
export const WORKOUT_LINE_HEIGHT_STEP = 0.1
export const DEFAULT_WORKOUT_LINE_HEIGHT = 1.4

// private.is_workout_line_height in supabase/migrations applies the same range; change both together
export const isWorkoutLineHeight = (value: unknown): value is number =>
  typeof value === 'number' && value >= MIN_WORKOUT_LINE_HEIGHT && value <= MAX_WORKOUT_LINE_HEIGHT

export const isWorkoutLineHeightChoice = (value: unknown): value is number | null => value === null || isWorkoutLineHeight(value)

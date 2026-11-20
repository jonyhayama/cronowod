export const MIN_WORKOUT_FONT_SIZE = 2
export const MAX_WORKOUT_FONT_SIZE = 12
export const WORKOUT_FONT_SIZE_STEP = 0.5

// private.is_workout_font_size in supabase/migrations applies the same range; change both together
export const isWorkoutFontSize = (value: unknown): value is number =>
  typeof value === 'number' && value >= MIN_WORKOUT_FONT_SIZE && value <= MAX_WORKOUT_FONT_SIZE

export const isWorkoutFontSizeChoice = (value: unknown): value is number | null => value === null || isWorkoutFontSize(value)

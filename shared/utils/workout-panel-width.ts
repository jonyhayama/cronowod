export const MIN_WORKOUT_PANEL_WIDTH = 30
export const MAX_WORKOUT_PANEL_WIDTH = 55
export const WORKOUT_PANEL_WIDTH_STEP = 5
export const DEFAULT_WORKOUT_PANEL_WIDTH = 40

// private.is_workout_panel_width in supabase/migrations applies the same rules; change both together
export const isWorkoutPanelWidth = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= MIN_WORKOUT_PANEL_WIDTH && value <= MAX_WORKOUT_PANEL_WIDTH

export const isWorkoutPanelWidthChoice = (value: unknown): value is number | null => value === null || isWorkoutPanelWidth(value)

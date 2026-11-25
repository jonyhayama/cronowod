import { DEFAULT_WORKOUT_PANEL_WIDTH, MAX_WORKOUT_PANEL_WIDTH, MIN_WORKOUT_PANEL_WIDTH } from '../../shared/utils/workout-panel-width.ts'

export interface WorkoutPanelWidthCase {
  name: string
  panelWidth: number | null
  valid: boolean
}

export const WORKOUT_PANEL_WIDTH_CASES: WorkoutPanelWidthCase[] = [
  { name: 'no panel width, so the panel keeps the default width', panelWidth: null, valid: true },
  { name: 'the narrowest panel width', panelWidth: MIN_WORKOUT_PANEL_WIDTH, valid: true },
  { name: 'the widest panel width', panelWidth: MAX_WORKOUT_PANEL_WIDTH, valid: true },
  { name: 'the default panel width written out', panelWidth: DEFAULT_WORKOUT_PANEL_WIDTH, valid: true },
  { name: 'a panel width between steps', panelWidth: 42, valid: true },
  { name: 'a panel width that is not a whole percent', panelWidth: 42.5, valid: false },
  { name: 'a panel width just below the narrowest', panelWidth: 29, valid: false },
  { name: 'a panel width just above the widest', panelWidth: 56, valid: false },
  { name: 'a panel width of zero', panelWidth: 0, valid: false },
  { name: 'a negative panel width', panelWidth: -40, valid: false }
]

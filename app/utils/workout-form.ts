import type { FormError } from '@nuxt/ui'
import type { TimerConfig } from '../../shared/utils/timer-config.ts'
import { emptyTimerForm, timerFormErrorsOf, timerFormOf, timerOfForm } from './timer-form.ts'
import type { TimerFormState } from './timer-form.ts'

export interface WorkoutFormState extends TimerFormState {
  title: string
  description: string
  fontSize: number | null
  showTitle: boolean
  lineHeight: number | null
  panelWidth: number | null
}

export interface WorkoutInput {
  title: string
  description: string
  timer: TimerConfig
  font_size: number | null
  show_title: boolean
  line_height: number | null
  panel_width: number | null
}

const TITLE_REQUIRED_MESSAGE = 'Dê um título para o treino.'

export const emptyWorkoutForm = (): WorkoutFormState => ({
  title: '',
  description: '',
  fontSize: null,
  showTitle: true,
  lineHeight: null,
  panelWidth: null,
  ...emptyTimerForm()
})

export const workoutFormOf = (workout: Omit<WorkoutInput, 'timer'> & { timer: unknown }): WorkoutFormState => ({
  title: workout.title,
  description: workout.description,
  fontSize: workout.font_size,
  showTitle: workout.show_title,
  lineHeight: workout.line_height,
  panelWidth: workout.panel_width,
  ...timerFormOf(workout.timer as TimerConfig)
})

export const workoutFormErrorsOf = (form: Partial<WorkoutFormState>): FormError[] => [
  ...(form.title?.trim() ? [] : [{ name: 'title', message: TITLE_REQUIRED_MESSAGE }]),
  ...timerFormErrorsOf(form)
]

export const workoutInputOf = (form: WorkoutFormState): WorkoutInput => ({
  title: form.title.trim(),
  description: form.description,
  timer: timerOfForm(form),
  font_size: form.fontSize,
  show_title: form.showTitle,
  line_height: form.lineHeight,
  panel_width: form.panelWidth
})

export const firstLineOf = (description: string) => description.split('\n').find(line => line.trim())?.trim() ?? ''

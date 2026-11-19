import type { FormError } from '@nuxt/ui'
import type { TimerConfig } from '../../shared/utils/timer-config.ts'
import { emptyTimerForm, timerFormErrorsOf, timerFormOf, timerOfForm } from './timer-form.ts'
import type { TimerFormState } from './timer-form.ts'

export interface WorkoutFormState extends TimerFormState {
  title: string
  description: string
}

export interface WorkoutInput {
  title: string
  description: string
  timer: TimerConfig
}

const TITLE_REQUIRED_MESSAGE = 'Dê um título para o treino.'

export const emptyWorkoutForm = (): WorkoutFormState => ({ title: '', description: '', ...emptyTimerForm() })

export const workoutFormOf = (workout: { title: string, description: string, timer: unknown }): WorkoutFormState => ({
  title: workout.title,
  description: workout.description,
  ...timerFormOf(workout.timer as TimerConfig)
})

export const workoutFormErrorsOf = (form: Partial<WorkoutFormState>): FormError[] => [
  ...(form.title?.trim() ? [] : [{ name: 'title', message: TITLE_REQUIRED_MESSAGE }]),
  ...timerFormErrorsOf(form)
]

export const workoutInputOf = (form: WorkoutFormState): WorkoutInput => ({
  title: form.title.trim(),
  description: form.description,
  timer: timerOfForm(form)
})

export const firstLineOf = (description: string) => description.split('\n').find(line => line.trim())?.trim() ?? ''

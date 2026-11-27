import type { FormError } from '@nuxt/ui'
import type { Benchmark } from '../../shared/utils/benchmarks.ts'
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
  scheduledOn: string
}

export interface WorkoutInput {
  title: string
  description: string
  timer: TimerConfig
  font_size: number | null
  show_title: boolean
  line_height: number | null
  panel_width: number | null
  scheduled_on: string | null
}

const TITLE_REQUIRED_MESSAGE = 'Dê um título para o treino.'

export const emptyWorkoutForm = (scheduledOn = ''): WorkoutFormState => ({
  title: '',
  description: '',
  fontSize: null,
  showTitle: true,
  lineHeight: null,
  panelWidth: null,
  scheduledOn,
  ...emptyTimerForm()
})

export const workoutFormOf = (workout: Omit<WorkoutInput, 'timer'> & { timer: unknown }): WorkoutFormState => ({
  title: workout.title,
  description: workout.description,
  fontSize: workout.font_size,
  showTitle: workout.show_title,
  lineHeight: workout.line_height,
  panelWidth: workout.panel_width,
  scheduledOn: workout.scheduled_on ?? '',
  ...timerFormOf(workout.timer as TimerConfig)
})

export const withBenchmark = (form: WorkoutFormState, benchmark: Benchmark): WorkoutFormState => ({
  ...form,
  ...timerFormOf(benchmark.timer),
  title: benchmark.name,
  description: benchmark.description
})

export const hasTitleOrDescription = (form: WorkoutFormState) => !!form.title.trim() || !!form.description.trim()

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
  panel_width: form.panelWidth,
  scheduled_on: form.scheduledOn || null
})

export const firstLineOf = (description: string) => description.split('\n').find(line => line.trim())?.trim() ?? ''

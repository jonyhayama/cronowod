import type { FormError } from '@nuxt/ui'
import { DEFAULT_TABATA_TIMER } from '../../shared/utils/timer-config.ts'
import type { TimerConfig, TimerType } from '../../shared/utils/timer-config.ts'
import { MAX_TIMER_ROUNDS, MAX_TIMER_SECONDS, timerConfigErrorsOf, timerFieldsOf } from '../../shared/utils/timer-validation.ts'
import type { TimerConfigError, TimerConfigField, TimerConfigProblem } from '../../shared/utils/timer-validation.ts'
import { durationTextOf, secondsOfDurationText } from './timer-duration.ts'

type TimerFormField = Exclude<TimerConfigField, 'type'>

export interface WorkoutFormState extends Record<TimerFormField, string> {
  title: string
  description: string
  type: TimerType
}

export interface WorkoutInput {
  title: string
  description: string
  timer: TimerConfig
}

export const TIMER_FIELD_LABELS: Record<TimerFormField, string> = {
  rounds: 'Rodadas',
  durationSeconds: 'Duração (mm:ss)',
  capSeconds: 'Limite de tempo (mm:ss, opcional)',
  intervalSeconds: 'Intervalo (mm:ss)',
  workSeconds: 'Trabalho (mm:ss)',
  restSeconds: 'Descanso (mm:ss)'
}

const TITLE_REQUIRED_MESSAGE = 'Dê um título para o treino.'

const UNKNOWN_TYPE_MESSAGE = 'Escolha o tipo de timer.'

const WHOLE_NUMBER_PATTERN = /^\d+$/

const OPTIONAL_FIELDS: TimerFormField[] = ['capSeconds']

const MAX_DURATION_TEXT = durationTextOf(MAX_TIMER_SECONDS)

const PROBLEM_MESSAGES: Record<'rounds' | 'duration', Record<TimerConfigProblem, string>> = {
  rounds: {
    unknown_type: UNKNOWN_TYPE_MESSAGE,
    not_whole_number: 'Informe um número inteiro de rodadas.',
    too_small: 'Use pelo menos 1 rodada.',
    too_large: `Use no máximo ${MAX_TIMER_ROUNDS} rodadas.`
  },
  duration: {
    unknown_type: UNKNOWN_TYPE_MESSAGE,
    not_whole_number: 'Informe a duração como minutos e segundos, por exemplo 1:30.',
    too_small: 'A duração precisa ser maior que 0:00.',
    too_large: `Use no máximo ${MAX_DURATION_TEXT}.`
  }
}

const blankFields = (): Record<TimerFormField, string> => ({
  rounds: '',
  durationSeconds: '',
  capSeconds: '',
  intervalSeconds: '',
  workSeconds: '',
  restSeconds: ''
})

export const emptyWorkoutForm = (): WorkoutFormState => ({ title: '', description: '', type: 'for_time', ...blankFields() })

const fieldTextOf = (field: TimerFormField, value: number) => field === 'rounds' ? String(value) : durationTextOf(value)

export const workoutFormOf = (workout: { title: string, description: string, timer: unknown }): WorkoutFormState => {
  const timer = workout.timer as TimerConfig
  const fields = Object.entries(timer).filter(([field]) => field !== 'type') as [TimerFormField, number][]
  return {
    ...emptyWorkoutForm(),
    title: workout.title,
    description: workout.description,
    type: timer.type,
    ...Object.fromEntries(fields.map(([field, value]) => [field, fieldTextOf(field, value)]))
  }
}

export const withTabataDefaults = (form: WorkoutFormState): WorkoutFormState => ({
  ...form,
  rounds: form.rounds || String(DEFAULT_TABATA_TIMER.rounds),
  workSeconds: form.workSeconds || durationTextOf(DEFAULT_TABATA_TIMER.workSeconds),
  restSeconds: form.restSeconds || durationTextOf(DEFAULT_TABATA_TIMER.restSeconds)
})

const numberOfField = (field: TimerFormField, text: string) => {
  if (field === 'rounds') return WHOLE_NUMBER_PATTERN.test(text.trim()) ? Number(text) : Number.NaN
  return secondsOfDurationText(text) ?? Number.NaN
}

const isSkipped = (field: TimerFormField, text: string) => OPTIONAL_FIELDS.includes(field) && !text.trim()

const timerOf = (form: WorkoutFormState) => {
  const fields = timerFieldsOf(form.type) as TimerFormField[]
  const entries = fields.filter(field => !isSkipped(field, form[field])).map(field => [field, numberOfField(field, form[field])])
  return { type: form.type, ...Object.fromEntries(entries) }
}

const messageOf = ({ field, problem }: TimerConfigError) =>
  PROBLEM_MESSAGES[field === 'rounds' ? 'rounds' : 'duration'][problem]

export const workoutFormErrorsOf = (form: Partial<WorkoutFormState>): FormError[] => [
  ...(form.title?.trim() ? [] : [{ name: 'title', message: TITLE_REQUIRED_MESSAGE }]),
  ...timerConfigErrorsOf(timerOf(form as WorkoutFormState)).map(error => ({ name: error.field, message: messageOf(error) }))
]

export const workoutInputOf = (form: WorkoutFormState): WorkoutInput => ({
  title: form.title.trim(),
  description: form.description,
  timer: timerOf(form) as TimerConfig
})

export const firstLineOf = (description: string) => description.split('\n').find(line => line.trim())?.trim() ?? ''

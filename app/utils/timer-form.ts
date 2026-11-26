import type { FormError } from '@nuxt/ui'
import { DEFAULT_EMOM_TIMER, DEFAULT_TABATA_TIMER } from '../../shared/utils/timer-config.ts'
import type { TimerConfig, TimerType } from '../../shared/utils/timer-config.ts'
import { MAX_TIMER_NAME_LENGTH, MAX_TIMER_ROUNDS, MAX_TIMER_SECONDS, timerConfigErrorsOf, timerFieldsOf } from '../../shared/utils/timer-validation.ts'
import type { TimerConfigError, TimerConfigField, TimerNameProblem, TimerNumberField, TimerNumberProblem } from '../../shared/utils/timer-validation.ts'
import { durationTextOf, secondsOfDurationText } from './timer-duration.ts'

export type TimerFormField = Exclude<TimerConfigField, 'type'>

export interface TimerFormState extends Record<TimerFormField, string> {
  type: TimerType
}

export const TIMER_FIELD_LABELS: Record<TimerFormField, string> = {
  name: 'Nome na TV (opcional)',
  rounds: 'Rounds',
  durationSeconds: 'Duração',
  capSeconds: 'Cap (opcional)',
  intervalSeconds: 'Intervalo',
  workSeconds: 'Trabalho',
  restSeconds: 'Descanso'
}

const SKIPPED_FIELD_HINTS: Partial<Record<TimerFormField, string>> = {
  capSeconds: 'Sem cap'
}

const UNKNOWN_TYPE_MESSAGE = 'Escolha o tipo de timer.'

const WHOLE_NUMBER_PATTERN = /^\d+$/

const OPTIONAL_FIELDS: TimerFormField[] = ['name', 'capSeconds']

const MAX_DURATION_TEXT = durationTextOf(MAX_TIMER_SECONDS)

const NUMBER_MESSAGES: Record<'rounds' | 'duration', Record<TimerNumberProblem, string>> = {
  rounds: {
    not_whole_number: 'Informe um número inteiro de rounds.',
    too_small: 'Use pelo menos 1 round.',
    too_large: `Use no máximo ${MAX_TIMER_ROUNDS} rounds.`
  },
  duration: {
    not_whole_number: 'Escolha a duração.',
    too_small: 'A duração precisa ser maior que 0:00.',
    too_large: `Use no máximo ${MAX_DURATION_TEXT}.`
  }
}

const NAME_MESSAGES: Record<TimerNameProblem, string> = {
  not_text: 'Escreva o nome como texto.',
  blank: 'Use pelo menos 1 caractere.',
  untrimmed: 'Tire os espaços do começo e do fim.',
  too_long: `Use no máximo ${MAX_TIMER_NAME_LENGTH} caracteres.`
}

export const emptyTimerForm = (): TimerFormState => ({
  type: 'for_time',
  name: '',
  rounds: '',
  durationSeconds: '',
  capSeconds: '',
  intervalSeconds: '',
  workSeconds: '',
  restSeconds: ''
})

const fieldTextOf = (field: TimerNumberField, value: number) => field === 'rounds' ? String(value) : durationTextOf(value)

export const timerFormOf = ({ type, name = '', ...numbers }: TimerConfig): TimerFormState => {
  const fields = Object.entries(numbers) as [TimerNumberField, number][]
  return {
    ...emptyTimerForm(),
    type,
    name,
    ...Object.fromEntries(fields.map(([field, value]) => [field, fieldTextOf(field, value)]))
  }
}

const DEFAULT_FIELDS_BY_TYPE: Partial<Record<TimerType, Partial<Record<TimerNumberField, number>>>> = {
  emom: {
    rounds: DEFAULT_EMOM_TIMER.rounds,
    intervalSeconds: DEFAULT_EMOM_TIMER.intervalSeconds
  },
  tabata: {
    rounds: DEFAULT_TABATA_TIMER.rounds,
    workSeconds: DEFAULT_TABATA_TIMER.workSeconds,
    restSeconds: DEFAULT_TABATA_TIMER.restSeconds
  }
}

export const withTimerDefaults = <Form extends TimerFormState>(form: Form): Form => {
  const defaults = Object.entries(DEFAULT_FIELDS_BY_TYPE[form.type] ?? {}) as [TimerNumberField, number][]
  return { ...form, ...Object.fromEntries(defaults.map(([field, value]) => [field, form[field] || fieldTextOf(field, value)])) }
}

const valueOfField = (field: TimerFormField, text: string) => {
  if (field === 'name') return text.trim()
  if (field === 'rounds') return WHOLE_NUMBER_PATTERN.test(text.trim()) ? Number(text) : Number.NaN
  return secondsOfDurationText(text) ?? Number.NaN
}

const isSkipped = (field: TimerFormField, text: string) => OPTIONAL_FIELDS.includes(field) && !text.trim()

export const isTimerDurationField = (field: TimerFormField) => field !== 'name' && field !== 'rounds'

const isZeroOptionalDuration = (field: TimerFormField, text: string) =>
  OPTIONAL_FIELDS.includes(field) && isTimerDurationField(field) && secondsOfDurationText(text) === 0

export const withTimerField = <Form extends TimerFormState>(form: Form, field: TimerFormField, text: string): Form =>
  ({ ...form, [field]: isZeroOptionalDuration(field, text) ? '' : text })

export const timerFieldHintOf = (form: TimerFormState, field: TimerFormField) =>
  isSkipped(field, form[field]) ? SKIPPED_FIELD_HINTS[field] : undefined

const timerDraftOf = (form: TimerFormState) => {
  const fields: TimerFormField[] = ['name', ...timerFieldsOf(form.type)]
  const entries = fields.filter(field => !isSkipped(field, form[field])).map(field => [field, valueOfField(field, form[field])])
  return { type: form.type, ...Object.fromEntries(entries) }
}

const messageOf = (error: TimerConfigError) => {
  switch (error.field) {
    case 'type': return UNKNOWN_TYPE_MESSAGE
    case 'name': return NAME_MESSAGES[error.problem]
    case 'rounds': return NUMBER_MESSAGES.rounds[error.problem]
    default: return NUMBER_MESSAGES.duration[error.problem]
  }
}

export const timerFormErrorsOf = (form: Partial<TimerFormState>): FormError[] =>
  timerConfigErrorsOf(timerDraftOf(form as TimerFormState)).map(error => ({ name: error.field, message: messageOf(error) }))

export const timerOfForm = (form: TimerFormState) => timerDraftOf(form) as TimerConfig

export const completeTimerOf = (form: TimerFormState) => timerFormErrorsOf(form).length ? null : timerOfForm(form)

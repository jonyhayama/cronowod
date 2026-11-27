import { isJsonObject } from './json-object.ts'
import type { TimerType } from './timer-config.ts'

const SECONDS_PER_HOUR = 3_600

export const MIN_TIMER_ROUNDS = 1
export const MAX_TIMER_ROUNDS = 99
export const MIN_TIMER_SECONDS = 1
export const MAX_TIMER_SECONDS = 4 * SECONDS_PER_HOUR
export const MAX_TIMER_NAME_LENGTH = 20

export type TimerNumberField = 'rounds' | 'durationSeconds' | 'capSeconds' | 'intervalSeconds' | 'workSeconds' | 'restSeconds'

export type TimerConfigField = 'type' | 'name' | TimerNumberField

export type TimerNumberProblem = 'not_whole_number' | 'too_small' | 'too_large'

export type TimerNameProblem = 'not_text' | 'blank' | 'untrimmed' | 'too_long'

export type TimerConfigError
  = | { field: 'type', problem: 'unknown_type' }
    | { field: 'name', problem: TimerNameProblem }
    | { field: TimerNumberField, problem: TimerNumberProblem }

interface FieldRule {
  field: TimerNumberField
  minimum: number
  maximum: number
  optional?: boolean
}

const roundsRule: FieldRule = { field: 'rounds', minimum: MIN_TIMER_ROUNDS, maximum: MAX_TIMER_ROUNDS }

const secondsRule = (field: TimerNumberField, optional = false): FieldRule =>
  ({ field, minimum: MIN_TIMER_SECONDS, maximum: MAX_TIMER_SECONDS, optional })

const RULES_BY_TYPE: Record<TimerType, FieldRule[]> = {
  for_time: [secondsRule('capSeconds', true)],
  amrap: [secondsRule('durationSeconds')],
  emom: [roundsRule, secondsRule('intervalSeconds')],
  tabata: [roundsRule, secondsRule('workSeconds'), secondsRule('restSeconds')]
}

const problemOf = (value: unknown, { minimum, maximum }: FieldRule): TimerNumberProblem | null => {
  if (typeof value !== 'number' || !Number.isInteger(value)) return 'not_whole_number'
  if (value < minimum) return 'too_small'
  return value > maximum ? 'too_large' : null
}

const errorsOfRule = (config: Record<string, unknown>, rule: FieldRule): TimerConfigError[] => {
  if (rule.optional && !Object.hasOwn(config, rule.field)) return []
  const problem = problemOf(config[rule.field], rule)
  return problem ? [{ field: rule.field, problem }] : []
}

const codePointCountOf = (text: string) => [...text].length

const nameProblemOf = (name: unknown): TimerNameProblem | null => {
  if (typeof name !== 'string') return 'not_text'
  if (!name.trim()) return 'blank'
  if (name !== name.trim()) return 'untrimmed'
  return codePointCountOf(name) > MAX_TIMER_NAME_LENGTH ? 'too_long' : null
}

const nameErrorsOf = (config: Record<string, unknown>): TimerConfigError[] => {
  if (!Object.hasOwn(config, 'name')) return []
  const problem = nameProblemOf(config.name)
  return problem ? [{ field: 'name', problem }] : []
}

export const isTimerType = (value: unknown): value is TimerType =>
  typeof value === 'string' && Object.hasOwn(RULES_BY_TYPE, value)

// private.is_valid_timer in supabase/migrations applies the same rules; change both together
export const timerConfigErrorsOf = (config: unknown): TimerConfigError[] => {
  if (!isJsonObject(config) || !isTimerType(config.type)) return [{ field: 'type', problem: 'unknown_type' }]
  return [...nameErrorsOf(config), ...RULES_BY_TYPE[config.type].flatMap(rule => errorsOfRule(config, rule))]
}

export const timerFieldsOf = (type: TimerType) => RULES_BY_TYPE[type].map(rule => rule.field)

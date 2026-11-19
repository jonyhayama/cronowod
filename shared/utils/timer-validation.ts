import type { TimerType } from './timer-config.ts'

const SECONDS_PER_HOUR = 3_600

export const MIN_TIMER_ROUNDS = 1
export const MAX_TIMER_ROUNDS = 99
export const MIN_TIMER_SECONDS = 1
export const MAX_TIMER_SECONDS = 4 * SECONDS_PER_HOUR

export type TimerConfigField = 'type' | 'rounds' | 'durationSeconds' | 'capSeconds' | 'intervalSeconds' | 'workSeconds' | 'restSeconds'

export type TimerConfigProblem = 'unknown_type' | 'not_whole_number' | 'too_small' | 'too_large'

export interface TimerConfigError {
  field: TimerConfigField
  problem: TimerConfigProblem
}

interface FieldRule {
  field: TimerConfigField
  minimum: number
  maximum: number
  optional?: boolean
}

const roundsRule: FieldRule = { field: 'rounds', minimum: MIN_TIMER_ROUNDS, maximum: MAX_TIMER_ROUNDS }

const secondsRule = (field: TimerConfigField, optional = false): FieldRule =>
  ({ field, minimum: MIN_TIMER_SECONDS, maximum: MAX_TIMER_SECONDS, optional })

// private.is_valid_timer in supabase/migrations applies the same rules; change both together
const RULES_BY_TYPE: Record<TimerType, FieldRule[]> = {
  for_time: [secondsRule('capSeconds', true)],
  amrap: [secondsRule('durationSeconds')],
  emom: [roundsRule, secondsRule('intervalSeconds')],
  tabata: [roundsRule, secondsRule('workSeconds'), secondsRule('restSeconds')],
  countdown: [secondsRule('durationSeconds')]
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const problemOf = (value: unknown, { minimum, maximum }: FieldRule): TimerConfigProblem | null => {
  if (typeof value !== 'number' || !Number.isInteger(value)) return 'not_whole_number'
  if (value < minimum) return 'too_small'
  return value > maximum ? 'too_large' : null
}

const errorsOfRule = (config: Record<string, unknown>, rule: FieldRule): TimerConfigError[] => {
  if (rule.optional && !Object.hasOwn(config, rule.field)) return []
  const problem = problemOf(config[rule.field], rule)
  return problem ? [{ field: rule.field, problem }] : []
}

const isTimerType = (value: unknown): value is TimerType =>
  typeof value === 'string' && Object.hasOwn(RULES_BY_TYPE, value)

export const timerConfigErrorsOf = (config: unknown): TimerConfigError[] => {
  if (!isRecord(config) || !isTimerType(config.type)) return [{ field: 'type', problem: 'unknown_type' }]
  return RULES_BY_TYPE[config.type].flatMap(rule => errorsOfRule(config, rule))
}

export const timerFieldsOf = (type: TimerType) => RULES_BY_TYPE[type].map(rule => rule.field)

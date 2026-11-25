import { MAX_TIMER_NAME_LENGTH, MAX_TIMER_ROUNDS, MAX_TIMER_SECONDS } from '../../shared/utils/timer-validation.ts'

export interface TimerConfigCase {
  name: string
  config: unknown
  valid: boolean
}

const AMRAP = { type: 'amrap', durationSeconds: 60 }

export const TIMER_CONFIG_CASES: TimerConfigCase[] = [
  { name: 'a for time timer without a cap', config: { type: 'for_time' }, valid: true },
  { name: 'a for time timer with a cap', config: { type: 'for_time', capSeconds: 600 }, valid: true },
  { name: 'an amrap timer', config: { type: 'amrap', durationSeconds: 1200 }, valid: true },
  { name: 'an emom timer', config: { type: 'emom', rounds: 10, intervalSeconds: 60 }, valid: true },
  { name: 'a tabata timer', config: { type: 'tabata', rounds: 8, workSeconds: 20, restSeconds: 10 }, valid: true },
  { name: 'a timer at the maximum rounds', config: { type: 'emom', rounds: MAX_TIMER_ROUNDS, intervalSeconds: 60 }, valid: true },
  { name: 'a timer at the maximum seconds', config: { type: 'amrap', durationSeconds: MAX_TIMER_SECONDS }, valid: true },
  { name: 'a timer at the minimum rounds and seconds', config: { type: 'emom', rounds: 1, intervalSeconds: 1 }, valid: true },
  { name: 'a whole number written with a decimal point', config: { type: 'amrap', durationSeconds: 60.0 }, valid: true },
  { name: 'a timer with extra fields', config: { type: 'amrap', durationSeconds: 60, note: 'hard' }, valid: true },
  { name: 'a tabata timer named for the TV', config: { type: 'tabata', rounds: 5, workSeconds: 60, restSeconds: 60, name: 'On/Off' }, valid: true },
  { name: 'a named for time timer', config: { type: 'for_time', name: 'Aquecimento' }, valid: true },
  { name: 'a named amrap timer', config: { ...AMRAP, name: 'Cindy' }, valid: true },
  { name: 'a named emom timer', config: { type: 'emom', rounds: 10, intervalSeconds: 60, name: 'Wall balls' }, valid: true },
  { name: 'a name at the maximum length', config: { ...AMRAP, name: 'A'.repeat(MAX_TIMER_NAME_LENGTH) }, valid: true },
  { name: 'a name with accented letters', config: { ...AMRAP, name: 'Aquecimento é ç' }, valid: true },
  { name: 'a name of emoji at the maximum length in code points', config: { ...AMRAP, name: '💪'.repeat(MAX_TIMER_NAME_LENGTH) }, valid: true },
  { name: 'a null timer', config: null, valid: false },
  { name: 'a timer that is not an object', config: 'amrap', valid: false },
  { name: 'a timer that is an array', config: [{ type: 'amrap', durationSeconds: 60 }], valid: false },
  { name: 'a timer without a type', config: { durationSeconds: 60 }, valid: false },
  { name: 'a timer with an unknown type', config: { type: 'stopwatch', durationSeconds: 60 }, valid: false },
  { name: 'a countdown timer, a type that no longer exists', config: { type: 'countdown', durationSeconds: 300 }, valid: false },
  { name: 'a timer whose type is not a string', config: { type: 5, durationSeconds: 60 }, valid: false },
  { name: 'a timer whose type is inherited from Object', config: { type: 'constructor' }, valid: false },
  { name: 'an amrap timer without a duration', config: { type: 'amrap' }, valid: false },
  { name: 'a duration of zero seconds', config: { type: 'amrap', durationSeconds: 0 }, valid: false },
  { name: 'a negative duration', config: { type: 'amrap', durationSeconds: -30 }, valid: false },
  { name: 'a fractional duration', config: { type: 'amrap', durationSeconds: 30.5 }, valid: false },
  { name: 'a duration written as text', config: { type: 'amrap', durationSeconds: '30' }, valid: false },
  { name: 'a null duration', config: { type: 'amrap', durationSeconds: null }, valid: false },
  { name: 'a duration over the maximum', config: { type: 'amrap', durationSeconds: MAX_TIMER_SECONDS + 1 }, valid: false },
  { name: 'a for time cap of zero seconds', config: { type: 'for_time', capSeconds: 0 }, valid: false },
  { name: 'a for time cap that is null', config: { type: 'for_time', capSeconds: null }, valid: false },
  { name: 'a for time cap over the maximum', config: { type: 'for_time', capSeconds: MAX_TIMER_SECONDS + 1 }, valid: false },
  { name: 'an emom timer with zero rounds', config: { type: 'emom', rounds: 0, intervalSeconds: 60 }, valid: false },
  { name: 'an emom timer with fractional rounds', config: { type: 'emom', rounds: 2.5, intervalSeconds: 60 }, valid: false },
  { name: 'an emom timer with rounds over the maximum', config: { type: 'emom', rounds: MAX_TIMER_ROUNDS + 1, intervalSeconds: 60 }, valid: false },
  { name: 'an emom timer without an interval', config: { type: 'emom', rounds: 10 }, valid: false },
  { name: 'a tabata timer with zero work seconds', config: { type: 'tabata', rounds: 8, workSeconds: 0, restSeconds: 10 }, valid: false },
  { name: 'a tabata timer with zero rest seconds', config: { type: 'tabata', rounds: 8, workSeconds: 20, restSeconds: 0 }, valid: false },
  { name: 'a tabata timer without rounds', config: { type: 'tabata', workSeconds: 20, restSeconds: 10 }, valid: false },
  { name: 'a name over the maximum length', config: { ...AMRAP, name: 'A'.repeat(MAX_TIMER_NAME_LENGTH + 1) }, valid: false },
  { name: 'an empty name', config: { ...AMRAP, name: '' }, valid: false },
  { name: 'a name of only spaces', config: { ...AMRAP, name: '   ' }, valid: false },
  { name: 'a name with a leading space', config: { ...AMRAP, name: ' On/Off' }, valid: false },
  { name: 'a name with a trailing space', config: { ...AMRAP, name: 'On/Off ' }, valid: false },
  { name: 'a name starting with a tab', config: { ...AMRAP, name: '\tOn/Off' }, valid: false },
  { name: 'a name ending in a line break', config: { ...AMRAP, name: 'On/Off\n' }, valid: false },
  { name: 'a name ending in a no-break space', config: { ...AMRAP, name: 'On/Off\u00a0' }, valid: false },
  { name: 'a name starting with a zero width no-break space', config: { ...AMRAP, name: '\ufeffOn/Off' }, valid: false },
  { name: 'a name that is a number', config: { ...AMRAP, name: 5 }, valid: false },
  { name: 'a null name', config: { ...AMRAP, name: null }, valid: false }
]

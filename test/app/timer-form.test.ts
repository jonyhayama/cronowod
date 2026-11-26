import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  completeTimerOf,
  emptyTimerForm,
  isTimerDurationField,
  TIMER_FIELD_LABELS,
  timerFieldHintOf,
  timerFormErrorsOf,
  timerFormOf,
  timerOfForm,
  withTimerDefaults,
  withTimerField
} from '../../app/utils/timer-form.ts'
import type { TimerFormState } from '../../app/utils/timer-form.ts'

const formOf = (fields: Partial<TimerFormState>): TimerFormState => ({ ...emptyTimerForm(), ...fields })

const TIMER_FORM_FIELDS = ['name', 'rounds', 'durationSeconds', 'capSeconds', 'intervalSeconds', 'workSeconds', 'restSeconds'] as const

test('starts an empty timer form as a for time with every field blank', () => {
  assert.deepEqual(emptyTimerForm(), {
    type: 'for_time',
    name: '',
    rounds: '',
    durationSeconds: '',
    capSeconds: '',
    intervalSeconds: '',
    workSeconds: '',
    restSeconds: ''
  })
})

test('builds an emom timer from the form text', () => {
  assert.deepEqual(timerOfForm(formOf({ type: 'emom', rounds: '10', intervalSeconds: '1:00' })), { type: 'emom', rounds: 10, intervalSeconds: 60 })
})

test('leaves the cap out of a for time timer when its field is empty', () => {
  assert.deepEqual(timerOfForm(formOf({ type: 'for_time', capSeconds: ' ' })), { type: 'for_time' })
})

test('keeps only the fields of the chosen type', () => {
  const form = formOf({ type: 'amrap', durationSeconds: '5:00', rounds: '8', workSeconds: '0:20' })

  assert.deepEqual(timerOfForm(form), { type: 'amrap', durationSeconds: 300 })
})

test('names the timer with the text the coach typed, trimmed', () => {
  assert.deepEqual(
    timerOfForm(formOf({ type: 'tabata', name: '  On/Off ', rounds: '5', workSeconds: '1:00', restSeconds: '1:00' })),
    { type: 'tabata', name: 'On/Off', rounds: 5, workSeconds: 60, restSeconds: 60 }
  )
})

test('leaves the name out of the timer when its field is blank', () => {
  assert.deepEqual(timerOfForm(formOf({ type: 'amrap', name: '  ', durationSeconds: '20:00' })), { type: 'amrap', durationSeconds: 1200 })
})

test('keeps the name when the coach switches to another timer type', () => {
  const form = withTimerDefaults({ ...formOf({ type: 'amrap', name: 'On/Off', durationSeconds: '20:00' }), type: 'tabata' })

  assert.deepEqual(timerOfForm(form), { type: 'tabata', name: 'On/Off', rounds: 8, workSeconds: 20, restSeconds: 10 })
})

test('fills a form from a stored timer', () => {
  assert.deepEqual(
    timerFormOf({ type: 'tabata', rounds: 8, workSeconds: 20, restSeconds: 10 }),
    formOf({ type: 'tabata', rounds: '8', workSeconds: '0:20', restSeconds: '0:10' })
  )
})

test('fills the name of a form from a stored timer', () => {
  assert.deepEqual(
    timerFormOf({ type: 'amrap', name: 'Cindy', durationSeconds: 1200 }),
    formOf({ type: 'amrap', name: 'Cindy', durationSeconds: '20:00' })
  )
})

test('round-trips a timer through the form', () => {
  const timer = { type: 'for_time', capSeconds: 600 } as const

  assert.deepEqual(timerOfForm(timerFormOf(timer)), timer)
})

test('fills the empty tabata fields with the default 8 rounds of 0:20 work and 0:10 rest', () => {
  const { rounds, workSeconds, restSeconds } = withTimerDefaults(formOf({ type: 'tabata' }))

  assert.deepEqual([rounds, workSeconds, restSeconds], ['8', '0:20', '0:10'])
})

test('keeps the tabata fields the coach already filled in', () => {
  const { rounds, workSeconds, restSeconds } = withTimerDefaults(formOf({ type: 'tabata', rounds: '5', workSeconds: '0:30' }))

  assert.deepEqual([rounds, workSeconds, restSeconds], ['5', '0:30', '0:10'])
})

test('fills an empty emom with ten rounds of one minute', () => {
  const { rounds, intervalSeconds } = withTimerDefaults(formOf({ type: 'emom' }))

  assert.deepEqual([rounds, intervalSeconds], ['10', '1:00'])
})

test('keeps the emom rounds and interval the coach already filled in', () => {
  const { rounds, intervalSeconds } = withTimerDefaults(formOf({ type: 'emom', rounds: '12', intervalSeconds: '2:00' }))

  assert.deepEqual([rounds, intervalSeconds], ['12', '2:00'])
})

test('leaves a form unchanged when its timer type has no defaults', () => {
  const form = formOf({ type: 'amrap' })

  assert.deepEqual(withTimerDefaults(form), form)
})

test('keeps the other fields of a larger form when filling the timer defaults', () => {
  assert.equal(withTimerDefaults({ ...formOf({ type: 'tabata' }), title: 'Squats' }).title, 'Squats')
})

test('accepts a complete timer form', () => {
  assert.deepEqual(timerFormErrorsOf(formOf({ type: 'amrap', durationSeconds: '20:00' })), [])
})

test('rejects zero rounds', () => {
  assert.deepEqual(
    timerFormErrorsOf(formOf({ type: 'emom', rounds: '0', intervalSeconds: '1:00' })),
    [{ name: 'rounds', message: 'Use pelo menos 1 round.' }]
  )
})

test('rejects rounds over the maximum', () => {
  assert.deepEqual(
    timerFormErrorsOf(formOf({ type: 'emom', rounds: '100', intervalSeconds: '1:00' })),
    [{ name: 'rounds', message: 'Use no máximo 99 rounds.' }]
  )
})

test('rejects rounds that are not a whole number', () => {
  assert.deepEqual(
    timerFormErrorsOf(formOf({ type: 'emom', rounds: '2,5', intervalSeconds: '1:00' })),
    [{ name: 'rounds', message: 'Informe um número inteiro de rounds.' }]
  )
})

test('rejects a duration of 0:00', () => {
  assert.deepEqual(
    timerFormErrorsOf(formOf({ type: 'amrap', durationSeconds: '0:00' })),
    [{ name: 'durationSeconds', message: 'A duração precisa ser maior que 0:00.' }]
  )
})

test('rejects a duration over the maximum', () => {
  assert.deepEqual(
    timerFormErrorsOf(formOf({ type: 'amrap', durationSeconds: '240:01' })),
    [{ name: 'durationSeconds', message: 'Use no máximo 240:00.' }]
  )
})

test('asks for a duration the coach has not chosen yet', () => {
  assert.deepEqual(
    timerFormErrorsOf(formOf({ type: 'amrap', durationSeconds: '' })),
    [{ name: 'durationSeconds', message: 'Escolha a duração.' }]
  )
})

test('rejects a for time cap of 0:00 but accepts it empty', () => {
  assert.deepEqual(
    [timerFormErrorsOf(formOf({ type: 'for_time', capSeconds: '0:00' })), timerFormErrorsOf(formOf({ type: 'for_time' }))],
    [[{ name: 'capSeconds', message: 'A duração precisa ser maior que 0:00.' }], []]
  )
})

test('clears the cap when the coach sets it to 0:00, so the for time has no cap', () => {
  const form = withTimerField(formOf({ type: 'for_time', capSeconds: '12:00' }), 'capSeconds', '0:00')

  assert.deepEqual([form.capSeconds, timerOfForm(form)], ['', { type: 'for_time' }])
})

test('keeps a required duration set to 0:00 so the form can reject it', () => {
  const form = withTimerField(formOf({ type: 'amrap', durationSeconds: '20:00' }), 'durationSeconds', '0:00')

  assert.deepEqual(
    [form.durationSeconds, timerFormErrorsOf(form)],
    ['0:00', [{ name: 'durationSeconds', message: 'A duração precisa ser maior que 0:00.' }]]
  )
})

test('keeps a timer name that reads like 0:00', () => {
  assert.equal(withTimerField(formOf({ type: 'for_time' }), 'name', '0:00').name, '0:00')
})

test('keeps the other fields of a larger form when changing one timer field', () => {
  assert.equal(withTimerField({ ...formOf({ type: 'amrap' }), title: 'Cindy' }, 'durationSeconds', '20:00').title, 'Cindy')
})

test('hints that a for time without a cap has no cap', () => {
  assert.deepEqual(
    [timerFieldHintOf(formOf({ type: 'for_time' }), 'capSeconds'), timerFieldHintOf(formOf({ type: 'for_time', capSeconds: '12:00' }), 'capSeconds')],
    ['Sem cap', undefined]
  )
})

test('hints nothing for the other blank timer fields', () => {
  const fields = TIMER_FORM_FIELDS.filter(field => field !== 'capSeconds')

  assert.deepEqual(fields.map(field => timerFieldHintOf(formOf({}), field)), Array(fields.length).fill(undefined))
})

test('treats every timer field but the name and the rounds as a duration', () => {
  assert.deepEqual(TIMER_FORM_FIELDS.filter(isTimerDurationField), ['durationSeconds', 'capSeconds', 'intervalSeconds', 'workSeconds', 'restSeconds'])
})

test('labels the durations without a typing hint', () => {
  assert.deepEqual(TIMER_FIELD_LABELS, {
    name: 'Nome na TV (opcional)',
    rounds: 'Rounds',
    durationSeconds: 'Duração',
    capSeconds: 'Cap (opcional)',
    intervalSeconds: 'Intervalo',
    workSeconds: 'Trabalho',
    restSeconds: 'Descanso'
  })
})

test('rejects a name over 20 characters', () => {
  assert.deepEqual(
    timerFormErrorsOf(formOf({ type: 'for_time', name: 'Aquecimento completo!' })),
    [{ name: 'name', message: 'Use no máximo 20 caracteres.' }]
  )
})

test('counts each emoji in a name as one character', () => {
  assert.deepEqual(timerFormErrorsOf(formOf({ type: 'for_time', name: '💪'.repeat(20) })), [])
})

test('reports every invalid timer field of a tabata at once', () => {
  assert.deepEqual(
    timerFormErrorsOf(formOf({ type: 'tabata', rounds: '0', workSeconds: '0:00', restSeconds: '0:10' })),
    [
      { name: 'rounds', message: 'Use pelo menos 1 round.' },
      { name: 'workSeconds', message: 'A duração precisa ser maior que 0:00.' }
    ]
  )
})

test('ignores fields that belong to another type', () => {
  assert.deepEqual(timerFormErrorsOf(formOf({ type: 'amrap', durationSeconds: '20:00', rounds: '0', workSeconds: 'x' })), [])
})

test('reads the timer of a form whose timer fields are complete', () => {
  assert.deepEqual(completeTimerOf(formOf({ type: 'amrap', durationSeconds: '20:00' })), { type: 'amrap', durationSeconds: 1200 })
})

test('reads no timer from a form whose timer fields are not complete yet', () => {
  assert.equal(completeTimerOf(formOf({ type: 'emom', rounds: '10', intervalSeconds: '' })), null)
})

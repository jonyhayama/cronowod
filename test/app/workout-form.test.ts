import assert from 'node:assert/strict'
import { test } from 'node:test'
import { emptyWorkoutForm, firstLineOf, withTabataDefaults, workoutFormErrorsOf, workoutFormOf, workoutInputOf } from '../../app/utils/workout-form.ts'
import type { WorkoutFormState } from '../../app/utils/workout-form.ts'

const formOf = (fields: Partial<WorkoutFormState>): WorkoutFormState => ({ ...emptyWorkoutForm(), title: 'Fran', ...fields })

test('builds an emom workout from the form text', () => {
  const form = formOf({ type: 'emom', rounds: '10', intervalSeconds: '1:00', description: '  12 wall balls\n\n10 burpees  ' })

  assert.deepEqual(workoutInputOf(form), {
    title: 'Fran',
    description: '  12 wall balls\n\n10 burpees  ',
    timer: { type: 'emom', rounds: 10, intervalSeconds: 60 }
  })
})

test('trims the title but keeps the description exactly as typed', () => {
  const { title, description } = workoutInputOf(formOf({ title: '  Cindy  ', description: 'line one\r\n\r\n  line two\n' }))

  assert.deepEqual([title, description], ['Cindy', 'line one\r\n\r\n  line two\n'])
})

test('leaves the cap out of a for time workout when its field is empty', () => {
  assert.deepEqual(workoutInputOf(formOf({ type: 'for_time', capSeconds: ' ' })).timer, { type: 'for_time' })
})

test('keeps only the fields of the chosen type', () => {
  const form = formOf({ type: 'countdown', durationSeconds: '5:00', rounds: '8', workSeconds: '0:20' })

  assert.deepEqual(workoutInputOf(form).timer, { type: 'countdown', durationSeconds: 300 })
})

test('fills a form from a stored workout', () => {
  const form = workoutFormOf({ title: 'Tabata', description: 'Air squats', timer: { type: 'tabata', rounds: 8, workSeconds: 20, restSeconds: 10 } })

  assert.deepEqual(form, { ...emptyWorkoutForm(), title: 'Tabata', description: 'Air squats', type: 'tabata', rounds: '8', workSeconds: '0:20', restSeconds: '0:10' })
})

test('round-trips a workout through the form', () => {
  const workout = { title: 'Fran', description: '21-15-9', timer: { type: 'for_time', capSeconds: 600 } }

  assert.deepEqual(workoutInputOf(workoutFormOf(workout)), workout)
})

test('fills the empty tabata fields with the default 8 rounds of 0:20 work and 0:10 rest', () => {
  const { rounds, workSeconds, restSeconds } = withTabataDefaults(formOf({ type: 'tabata' }))

  assert.deepEqual([rounds, workSeconds, restSeconds], ['8', '0:20', '0:10'])
})

test('keeps the tabata fields the coach already filled in', () => {
  const { rounds, workSeconds, restSeconds } = withTabataDefaults(formOf({ type: 'tabata', rounds: '5', workSeconds: '0:30' }))

  assert.deepEqual([rounds, workSeconds, restSeconds], ['5', '0:30', '0:10'])
})

test('accepts a complete form', () => {
  assert.deepEqual(workoutFormErrorsOf(formOf({ type: 'amrap', durationSeconds: '20:00' })), [])
})

test('asks for a title when it is blank', () => {
  assert.deepEqual(
    workoutFormErrorsOf(formOf({ title: '  ', type: 'amrap', durationSeconds: '20:00' })),
    [{ name: 'title', message: 'Dê um título para o treino.' }]
  )
})

test('rejects zero rounds', () => {
  assert.deepEqual(
    workoutFormErrorsOf(formOf({ type: 'emom', rounds: '0', intervalSeconds: '1:00' })),
    [{ name: 'rounds', message: 'Use pelo menos 1 rodada.' }]
  )
})

test('rejects rounds over the maximum', () => {
  assert.deepEqual(
    workoutFormErrorsOf(formOf({ type: 'emom', rounds: '100', intervalSeconds: '1:00' })),
    [{ name: 'rounds', message: 'Use no máximo 99 rodadas.' }]
  )
})

test('rejects rounds that are not a whole number', () => {
  assert.deepEqual(
    workoutFormErrorsOf(formOf({ type: 'emom', rounds: '2,5', intervalSeconds: '1:00' })),
    [{ name: 'rounds', message: 'Informe um número inteiro de rodadas.' }]
  )
})

test('rejects a duration of 0:00', () => {
  assert.deepEqual(
    workoutFormErrorsOf(formOf({ type: 'amrap', durationSeconds: '0:00' })),
    [{ name: 'durationSeconds', message: 'A duração precisa ser maior que 0:00.' }]
  )
})

test('rejects a duration over the maximum', () => {
  assert.deepEqual(
    workoutFormErrorsOf(formOf({ type: 'amrap', durationSeconds: '240:01' })),
    [{ name: 'durationSeconds', message: 'Use no máximo 240:00.' }]
  )
})

test('rejects a duration that is not minutes and seconds', () => {
  assert.deepEqual(
    workoutFormErrorsOf(formOf({ type: 'countdown', durationSeconds: '90' })),
    [{ name: 'durationSeconds', message: 'Informe a duração como minutos e segundos, por exemplo 1:30.' }]
  )
})

test('rejects a for time cap of 0:00 but accepts it empty', () => {
  assert.deepEqual(
    [workoutFormErrorsOf(formOf({ type: 'for_time', capSeconds: '0:00' })), workoutFormErrorsOf(formOf({ type: 'for_time' }))],
    [[{ name: 'capSeconds', message: 'A duração precisa ser maior que 0:00.' }], []]
  )
})

test('reports every invalid field of a tabata at once', () => {
  assert.deepEqual(
    workoutFormErrorsOf(formOf({ title: '', type: 'tabata', rounds: '0', workSeconds: '0:00', restSeconds: '0:10' })),
    [
      { name: 'title', message: 'Dê um título para o treino.' },
      { name: 'rounds', message: 'Use pelo menos 1 rodada.' },
      { name: 'workSeconds', message: 'A duração precisa ser maior que 0:00.' }
    ]
  )
})

test('ignores fields that belong to another type', () => {
  assert.deepEqual(workoutFormErrorsOf(formOf({ type: 'amrap', durationSeconds: '20:00', rounds: '0', workSeconds: 'x' })), [])
})

test('previews a description by its first line with text', () => {
  assert.equal(firstLineOf('\n  21-15-9 de:\nThrusters\nPull-ups'), '21-15-9 de:')
})

test('previews an empty description as nothing', () => {
  assert.equal(firstLineOf(' \n\n'), '')
})

import assert from 'node:assert/strict'
import { test } from 'node:test'
import { emptyWorkoutForm, firstLineOf, hasTitleOrDescription, withBenchmark, workoutFormErrorsOf, workoutFormOf, workoutInputOf } from '../../app/utils/workout-form.ts'
import type { WorkoutFormState } from '../../app/utils/workout-form.ts'

const formOf = (fields: Partial<WorkoutFormState>): WorkoutFormState => ({ ...emptyWorkoutForm(), title: 'Fran', ...fields })

test('builds an emom workout from the form text', () => {
  const form = formOf({ type: 'emom', rounds: '10', intervalSeconds: '1:00', description: '  12 wall balls\n\n10 burpees  ' })

  assert.deepEqual(workoutInputOf(form), {
    title: 'Fran',
    description: '  12 wall balls\n\n10 burpees  ',
    timer: { type: 'emom', rounds: 10, intervalSeconds: 60 },
    font_size: null,
    show_title: true,
    line_height: null,
    panel_width: null,
    scheduled_on: null
  })
})

test('trims the title but keeps the description exactly as typed', () => {
  const { title, description } = workoutInputOf(formOf({ title: '  Cindy  ', description: 'line one\r\n\r\n  line two\n' }))

  assert.deepEqual([title, description], ['Cindy', 'line one\r\n\r\n  line two\n'])
})

test('starts an empty workout form with its text fitting the TV by itself', () => {
  assert.equal(emptyWorkoutForm().fontSize, null)
})

test('starts an empty workout form showing its title, at the default line height and panel width', () => {
  const { showTitle, lineHeight, panelWidth } = emptyWorkoutForm()

  assert.deepEqual({ showTitle, lineHeight, panelWidth }, { showTitle: true, lineHeight: null, panelWidth: null })
})

test('starts an empty workout form with no date', () => {
  assert.equal(emptyWorkoutForm().scheduledOn, '')
})

test('starts an empty workout form on the day it is planned for', () => {
  assert.equal(emptyWorkoutForm('2026-11-24').scheduledOn, '2026-11-24')
})

test('stores the day a workout is planned for', () => {
  assert.equal(workoutInputOf(formOf({ scheduledOn: '2026-11-24' })).scheduled_on, '2026-11-24')
})

test('stores a workout with its date cleared as planned for no day', () => {
  assert.equal(workoutInputOf(formOf({ scheduledOn: '' })).scheduled_on, null)
})

test('fills a form from a stored workout', () => {
  const form = workoutFormOf({
    title: 'Tabata',
    description: 'Air squats',
    timer: { type: 'tabata', rounds: 8, workSeconds: 20, restSeconds: 10 },
    font_size: 6.5,
    show_title: false,
    line_height: 1.6,
    panel_width: 50,
    scheduled_on: '2026-11-24'
  })

  assert.deepEqual(form, {
    ...emptyWorkoutForm(),
    title: 'Tabata',
    description: 'Air squats',
    fontSize: 6.5,
    showTitle: false,
    lineHeight: 1.6,
    panelWidth: 50,
    scheduledOn: '2026-11-24',
    type: 'tabata',
    rounds: '8',
    workSeconds: '0:20',
    restSeconds: '0:10'
  })
})

test('round-trips a workout through the form', () => {
  const workout = { title: 'Fran', description: '21-15-9', timer: { type: 'for_time', capSeconds: 600 }, font_size: 7.5, show_title: false, line_height: 1.2, panel_width: 55, scheduled_on: '2026-11-30' }

  assert.deepEqual(workoutInputOf(workoutFormOf(workout)), workout)
})

test('round-trips a workout whose timer has a name for the TV', () => {
  const workout = {
    title: 'Intervalado',
    description: '1 min on / 1 min off',
    timer: { type: 'tabata', name: 'On/Off', rounds: 5, workSeconds: 60, restSeconds: 60 },
    font_size: null,
    show_title: true,
    line_height: null,
    panel_width: null,
    scheduled_on: null
  }

  assert.deepEqual(workoutInputOf(workoutFormOf(workout)), workout)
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

test('reports a blank title before every invalid timer field', () => {
  assert.deepEqual(
    workoutFormErrorsOf(formOf({ title: '', type: 'tabata', rounds: '0', workSeconds: '0:00', restSeconds: '0:10' })),
    [
      { name: 'title', message: 'Dê um título para o treino.' },
      { name: 'rounds', message: 'Use pelo menos 1 round.' },
      { name: 'workSeconds', message: 'A duração precisa ser maior que 0:00.' }
    ]
  )
})

test('previews a description by its first line with text', () => {
  assert.equal(firstLineOf('\n  21-15-9 de:\nThrusters\nPull-ups'), '21-15-9 de:')
})

test('previews an empty description as nothing', () => {
  assert.equal(firstLineOf(' \n\n'), '')
})

test('fills the title, description and timer of a form from a benchmark, keeping its date and panel settings', () => {
  const form = formOf({ title: 'Rascunho', description: 'Aquecimento', scheduledOn: '2026-11-27', fontSize: 6.5, showTitle: false, lineHeight: 1.6, panelWidth: 50, type: 'tabata', name: 'On/Off', rounds: '8', workSeconds: '0:20', restSeconds: '0:10' })
  const cindy = { category: 'girls' as const, name: 'Cindy', description: 'AMRAP 20 minutos:\n5 pull-ups', timer: { type: 'amrap' as const, durationSeconds: 1_200 } }

  assert.deepEqual(withBenchmark(form, cindy), {
    ...emptyWorkoutForm('2026-11-27'),
    title: 'Cindy',
    description: 'AMRAP 20 minutos:\n5 pull-ups',
    fontSize: 6.5,
    showTitle: false,
    lineHeight: 1.6,
    panelWidth: 50,
    type: 'amrap',
    durationSeconds: '20:00'
  })
})

test('tells a form with a title or a description apart from one with neither', () => {
  assert.deepEqual(
    [formOf({ title: 'Fran' }), formOf({ title: '', description: '21-15-9' }), formOf({ title: ' ', description: '\n  ' })].map(hasTitleOrDescription),
    [true, true, false]
  )
})

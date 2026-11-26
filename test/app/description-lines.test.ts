import assert from 'node:assert/strict'
import { test } from 'node:test'
import { compactDescriptionOf, descriptionLinesOf } from '../../app/utils/description-lines.ts'

test('bands the first typed line and alternates from there', () => {
  assert.deepEqual(descriptionLinesOf('21 thrusters\n21 pull-ups\n15 thrusters'), [
    { kind: 'line', text: '21 thrusters', banded: true },
    { kind: 'line', text: '21 pull-ups', banded: false },
    { kind: 'line', text: '15 thrusters', banded: true }
  ])
})

test('turns a blank line into a gap between two lines', () => {
  assert.deepEqual(descriptionLinesOf('Row\n\nRest'), [
    { kind: 'line', text: 'Row', banded: true },
    { kind: 'gap' },
    { kind: 'line', text: 'Rest', banded: false }
  ])
})

test('keeps alternating across a gap by counting only typed lines', () => {
  assert.deepEqual(descriptionLinesOf('A\nB\n\nC\nD'), [
    { kind: 'line', text: 'A', banded: true },
    { kind: 'line', text: 'B', banded: false },
    { kind: 'gap' },
    { kind: 'line', text: 'C', banded: true },
    { kind: 'line', text: 'D', banded: false }
  ])
})

test('turns every blank line in a run into its own gap', () => {
  assert.deepEqual(descriptionLinesOf('A\n\n\nB'), [
    { kind: 'line', text: 'A', banded: true },
    { kind: 'gap' },
    { kind: 'gap' },
    { kind: 'line', text: 'B', banded: false }
  ])
})

test('treats a whitespace-only line as blank', () => {
  assert.deepEqual(descriptionLinesOf('A\n   \t \nB'), [
    { kind: 'line', text: 'A', banded: true },
    { kind: 'gap' },
    { kind: 'line', text: 'B', banded: false }
  ])
})

test('drops blank lines before the first and after the last typed line', () => {
  assert.deepEqual(descriptionLinesOf('\n  \nA\nB\n\n \n'), [
    { kind: 'line', text: 'A', banded: true },
    { kind: 'line', text: 'B', banded: false }
  ])
})

test('keeps the spaces inside a typed line', () => {
  assert.deepEqual(descriptionLinesOf('  3 rounds:  10 reps'), [
    { kind: 'line', text: '  3 rounds:  10 reps', banded: true }
  ])
})

test('splits Windows line endings like Unix ones', () => {
  assert.deepEqual(descriptionLinesOf('A\r\n\r\nB'), [
    { kind: 'line', text: 'A', banded: true },
    { kind: 'gap' },
    { kind: 'line', text: 'B', banded: false }
  ])
})

test('gives an empty description no lines', () => {
  assert.deepEqual(descriptionLinesOf(''), [])
})

test('gives a description of only blank lines no lines', () => {
  assert.deepEqual(descriptionLinesOf('\n  \n\t\n'), [])
})

test('drops blank lines when compacting a description so a clamped preview shows only typed lines', () => {
  assert.equal(compactDescriptionOf('Minutos ímpares:\n12 wall balls\n\n  \nMinutos pares:\r\n10 burpees\n'), 'Minutos ímpares:\n12 wall balls\nMinutos pares:\n10 burpees')
})

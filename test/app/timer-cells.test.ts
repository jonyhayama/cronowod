import assert from 'node:assert/strict'
import { test } from 'node:test'
import { timerCellsOf } from '../../app/utils/timer-cells.ts'

test('gives every digit the same cell and the colon a narrower one', () => {
  assert.deepEqual(timerCellsOf('12:34'), [
    { character: '1', widthEm: 0.5 },
    { character: '2', widthEm: 0.5 },
    { character: ':', widthEm: 0.25 },
    { character: '3', widthEm: 0.5 },
    { character: '4', widthEm: 0.5 }
  ])
})

test('keeps minutes past an hour in digit cells', () => {
  assert.deepEqual(timerCellsOf('90:00').map(cell => cell.character), ['9', '0', ':', '0', '0'])
})

test('splits the bare seconds of the lead-in into digit cells', () => {
  assert.deepEqual(timerCellsOf('10'), [
    { character: '1', widthEm: 0.5 },
    { character: '0', widthEm: 0.5 }
  ])
})

test('gives no cells to an empty text', () => {
  assert.deepEqual(timerCellsOf(''), [])
})

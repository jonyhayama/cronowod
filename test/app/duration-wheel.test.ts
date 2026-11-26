import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  durationPartsOf,
  durationTextOfParts,
  MINUTES_COLUMN,
  scrollTopOfWheelValue,
  SECONDS_COLUMN,
  wheelValueAfterKey,
  wheelValueAtScroll,
  wheelValuesOf
} from '../../app/utils/duration-wheel.ts'

const ROW_HEIGHT = 28

test('spins the minutes from 0 to 240 and the seconds from 0 to 59, one at a time', () => {
  assert.deepEqual([MINUTES_COLUMN.range, SECONDS_COLUMN.range], [{ min: 0, max: 240, step: 1 }, { min: 0, max: 59, step: 1 }])
})

test('lists every value of a wheel column in order', () => {
  assert.deepEqual([wheelValuesOf({ min: 0, max: 4, step: 1 }), wheelValuesOf(MINUTES_COLUMN.range).length], [[0, 1, 2, 3, 4], 241])
})

test('splits a duration into minutes and seconds', () => {
  assert.deepEqual(['0:20', '1:30', '20:00', '240:00'].map(durationPartsOf), [
    { minutes: 0, seconds: 20 },
    { minutes: 1, seconds: 30 },
    { minutes: 20, seconds: 0 },
    { minutes: 240, seconds: 0 }
  ])
})

test('shows an empty duration at 0:00', () => {
  assert.deepEqual(durationPartsOf(''), { minutes: 0, seconds: 0 })
})

test('joins minutes and seconds back into a duration', () => {
  assert.deepEqual(
    [{ minutes: 0, seconds: 0 }, { minutes: 0, seconds: 5 }, { minutes: 10, seconds: 30 }, { minutes: 240, seconds: 59 }].map(durationTextOfParts),
    ['0:00', '0:05', '10:30', '240:59']
  )
})

test('writes the minutes plainly and the seconds with two digits', () => {
  assert.deepEqual([MINUTES_COLUMN.rowLabelOf(5), MINUTES_COLUMN.rowLabelOf(240), SECONDS_COLUMN.rowLabelOf(5), SECONDS_COLUMN.rowLabelOf(30)], ['5', '240', '05', '30'])
})

test('describes a wheel value in pt-BR words, singular only for one', () => {
  assert.deepEqual(
    [0, 1, 10].flatMap(value => [MINUTES_COLUMN.valueTextOf(value), SECONDS_COLUMN.valueTextOf(value)]),
    ['0 minutos', '0 segundos', '1 minuto', '1 segundo', '10 minutos', '10 segundos']
  )
})

test('steps a wheel column by one with the arrows and by ten with the page keys', () => {
  assert.deepEqual(
    ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown'].map(key => wheelValueAfterKey(SECONDS_COLUMN.range, 30, key)),
    [31, 29, 40, 20]
  )
})

test('keeps a stepped wheel column within its range', () => {
  assert.deepEqual(
    [
      wheelValueAfterKey(SECONDS_COLUMN.range, 59, 'ArrowUp'),
      wheelValueAfterKey(SECONDS_COLUMN.range, 55, 'PageUp'),
      wheelValueAfterKey(MINUTES_COLUMN.range, 0, 'ArrowDown'),
      wheelValueAfterKey(MINUTES_COLUMN.range, 4, 'PageDown')
    ],
    [59, 59, 0, 0]
  )
})

test('jumps a wheel column to its first and last value with Home and End', () => {
  assert.deepEqual(
    [wheelValueAfterKey(MINUTES_COLUMN.range, 12, 'Home'), wheelValueAfterKey(MINUTES_COLUMN.range, 12, 'End')],
    [0, 240]
  )
})

test('leaves a wheel column alone for keys that do not step it', () => {
  assert.deepEqual(['Tab', 'Enter', ' ', 'ArrowLeft'].map(key => wheelValueAfterKey(MINUTES_COLUMN.range, 12, key)), [null, null, null, null])
})

test('reads the value centred in a wheel column from its scroll position', () => {
  assert.deepEqual([0, 28, 280, 293, 295].map(scrollTop => wheelValueAtScroll(SECONDS_COLUMN.range, scrollTop, ROW_HEIGHT)), [0, 1, 10, 10, 11])
})

test('reads a wheel column bounced past its ends as its first or last value', () => {
  assert.deepEqual([-40, 2_000].map(scrollTop => wheelValueAtScroll(SECONDS_COLUMN.range, scrollTop, ROW_HEIGHT)), [0, 59])
})

test('scrolls a wheel column to the row of a value and reads that value back', () => {
  const scrollTops = [0, 1, 59].map(value => scrollTopOfWheelValue(SECONDS_COLUMN.range, value, ROW_HEIGHT))

  assert.deepEqual(
    [scrollTops, scrollTops.map(scrollTop => wheelValueAtScroll(SECONDS_COLUMN.range, scrollTop, ROW_HEIGHT))],
    [[0, 28, 1_652], [0, 1, 59]]
  )
})

import assert from 'node:assert/strict'
import { test } from 'node:test'
import { CsvSyntaxError, csvRecordsOf } from '../../shared/utils/csv.ts'

test('splits a record into fields at its commas', () => {
  assert.deepEqual(csvRecordsOf('Fran,girls,for_time'), [['Fran', 'girls', 'for_time']])
})

test('splits records at line feeds', () => {
  assert.deepEqual(csvRecordsOf('name,category\nFran,girls'), [['name', 'category'], ['Fran', 'girls']])
})

test('splits records at carriage return and line feed pairs', () => {
  assert.deepEqual(csvRecordsOf('name,category\r\nFran,girls\r\nMurph,heroes'), [['name', 'category'], ['Fran', 'girls'], ['Murph', 'heroes']])
})

test('reads a line break at the end of the text as the end of the last record', () => {
  assert.deepEqual([csvRecordsOf('Fran,girls\n'), csvRecordsOf('Fran,girls\r\n')], [[['Fran', 'girls']], [['Fran', 'girls']]])
})

test('keeps the commas inside a quoted field', () => {
  assert.deepEqual(csvRecordsOf('Eva,"Corrida de 1,6 km, depois 30 swings",for_time'), [['Eva', 'Corrida de 1,6 km, depois 30 swings', 'for_time']])
})

test('reads two double quotes inside a quoted field as one', () => {
  assert.deepEqual(csvRecordsOf('"Jack\'s ""Triangle""",heroes'), [['Jack\'s "Triangle"', 'heroes']])
})

test('keeps the line breaks inside a quoted field exactly as written', () => {
  assert.deepEqual(
    csvRecordsOf('Fran,"21-15-9 repetições de:\nThrusters\r\nPull-ups"\r\nCindy,"AMRAP"'),
    [['Fran', '21-15-9 repetições de:\nThrusters\r\nPull-ups'], ['Cindy', 'AMRAP']]
  )
})

test('reads empty fields between commas, at the end of a record and in quotes as empty', () => {
  assert.deepEqual(csvRecordsOf('Fran,,""\nCindy,1200,'), [['Fran', '', ''], ['Cindy', '1200', '']])
})

test('skips the byte order mark a spreadsheet writes at the start of the text', () => {
  assert.deepEqual(csvRecordsOf('﻿name,category\nFran,girls'), [['name', 'category'], ['Fran', 'girls']])
})

test('reads empty text as no records', () => {
  assert.deepEqual(csvRecordsOf(''), [])
})

test('rejects a quoted field that never closes', () => {
  assert.throws(() => csvRecordsOf('Fran,"21-15-9\nThrusters'), new CsvSyntaxError('unclosed quote at position 5'))
})

test('rejects a quote inside a field that does not start with one', () => {
  assert.throws(() => csvRecordsOf('Fran,21" box'), new CsvSyntaxError('unexpected character at position 7'))
})

test('rejects text right after the closing quote of a field', () => {
  assert.throws(() => csvRecordsOf('"Fran"girls,for_time'), new CsvSyntaxError('unexpected character at position 6'))
})

test('rejects a carriage return that is not followed by a line feed outside quotes', () => {
  assert.throws(() => csvRecordsOf('Fran\rCindy'), new CsvSyntaxError('unexpected character at position 4'))
})

import assert from 'node:assert/strict'
import { test } from 'node:test'
import { calendarDayOf, parseCalendarDay } from '../../app/utils/calendar-days.ts'

process.env.TZ = 'America/Sao_Paulo'

test('reads the calendar day of a moment on the device clock', () => {
  assert.equal(calendarDayOf(new Date(2026, 10, 27, 9, 0)), '2026-11-27')
})

test('keeps a Brazilian evening on its own day although it is already the next day in UTC', () => {
  assert.equal(calendarDayOf(new Date('2026-11-28T01:30:00Z')), '2026-11-27')
})

test('pads the month and day to two digits', () => {
  assert.equal(calendarDayOf(new Date(2027, 0, 5, 12, 0)), '2027-01-05')
})

test('accepts a calendar day written as year, month and day', () => {
  assert.equal(parseCalendarDay('2026-11-24'), '2026-11-24')
})

test('accepts the 29th of February in a leap year', () => {
  assert.equal(parseCalendarDay('2028-02-29'), '2028-02-29')
})

test('refuses a day that is not on the calendar', () => {
  assert.deepEqual(['2026-02-29', '2026-11-31', '2026-13-01', '2026-00-10', '2026-11-00'].map(parseCalendarDay), [null, null, null, null, null])
})

test('refuses a day written in any other shape', () => {
  assert.deepEqual(['24/11/2026', '2026-11-24T00:00:00Z', '2026-1-5', ' 2026-11-24', 'amanhã', ''].map(parseCalendarDay), [null, null, null, null, null, null])
})

test('refuses a value that is not a string', () => {
  assert.deepEqual([undefined, null, ['2026-11-24'], 20261124].map(parseCalendarDay), [null, null, null, null])
})

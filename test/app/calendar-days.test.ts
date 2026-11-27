import assert from 'node:assert/strict'
import { test } from 'node:test'
import { addDays, calendarDayOf, dayLabelOf, parseCalendarDay, todayLabelOf, weekDaysOf, weekRangeLabelOf, weekStartOf } from '../../app/utils/calendar-days.ts'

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

test('moves a day forward and back by whole days, across months, years and leap days', () => {
  assert.deepEqual(
    [addDays('2026-11-23', 7), addDays('2026-11-23', -7), addDays('2026-12-28', 6), addDays('2028-02-28', 1), addDays('2028-03-01', -1)],
    ['2026-11-30', '2026-11-16', '2027-01-03', '2028-02-29', '2028-02-29']
  )
})

test('starts a week on its Monday', () => {
  assert.equal(weekStartOf('2026-11-27'), '2026-11-23')
})

test('keeps a Monday as the start of its own week', () => {
  assert.equal(weekStartOf('2026-11-23'), '2026-11-23')
})

test('ends a week on its Sunday', () => {
  assert.equal(weekStartOf('2026-11-29'), '2026-11-23')
})

test('starts a week in the previous year when its Monday falls there', () => {
  assert.equal(weekStartOf('2027-01-01'), '2026-12-28')
})

test('lists the seven days of a week from Monday to Sunday', () => {
  assert.deepEqual(weekDaysOf('2026-11-23'), ['2026-11-23', '2026-11-24', '2026-11-25', '2026-11-26', '2026-11-27', '2026-11-28', '2026-11-29'])
})

test('lists a week that runs into the next month', () => {
  assert.deepEqual(weekDaysOf('2026-11-30'), ['2026-11-30', '2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05', '2026-12-06'])
})

test('labels each day of a week by its weekday and day of the month', () => {
  assert.deepEqual(weekDaysOf('2026-11-30').map(dayLabelOf), ['Seg 30', 'Ter 1', 'Qua 2', 'Qui 3', 'Sex 4', 'Sáb 5', 'Dom 6'])
})

test('labels today as today with its weekday and day of the month', () => {
  assert.equal(todayLabelOf('2026-11-27'), 'Hoje · sex 27')
})

test('labels a week within one month by its first and last day and the month', () => {
  assert.equal(weekRangeLabelOf('2026-11-23', '2026-11-27'), '23–29 nov')
})

test('labels a week that runs into the next month with both months', () => {
  assert.equal(weekRangeLabelOf('2026-11-30', '2026-11-27'), '30 nov – 6 dez')
})

test('labels a week that runs into the next year with both years', () => {
  assert.equal(weekRangeLabelOf('2026-12-28', '2026-11-27'), '28 dez 2026 – 3 jan 2027')
})

test('adds the year to a week of another year than today', () => {
  assert.deepEqual(
    [weekRangeLabelOf('2027-11-22', '2026-11-27'), weekRangeLabelOf('2025-03-31', '2026-11-27')],
    ['22–28 nov 2027', '31 mar – 6 abr 2025']
  )
})

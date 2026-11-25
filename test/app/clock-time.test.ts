import assert from 'node:assert/strict'
import { test } from 'node:test'
import { clockTimeOf } from '../../app/utils/clock-time.ts'

const SAO_PAULO = 'America/Sao_Paulo'

test('shows the hour and minute with leading zeros in 24-hour format', () => {
  assert.equal(clockTimeOf(Date.UTC(2026, 10, 25, 12, 5), SAO_PAULO), '09:05')
})

test('shows the last minute of the day as 23:59', () => {
  assert.equal(clockTimeOf(Date.UTC(2026, 10, 26, 2, 59), SAO_PAULO), '23:59')
})

test('shows midnight as 00:00 rather than 24:00', () => {
  assert.equal(clockTimeOf(Date.UTC(2026, 10, 25, 3, 0), SAO_PAULO), '00:00')
})

test('shows the afternoon in 24-hour format without an am or pm marker', () => {
  assert.equal(clockTimeOf(Date.UTC(2026, 10, 25, 21, 30), SAO_PAULO), '18:30')
})

test('ignores the seconds', () => {
  assert.equal(clockTimeOf(Date.UTC(2026, 10, 25, 12, 5, 59), SAO_PAULO), '09:05')
})

test('reads the same instant differently in another time zone', () => {
  assert.equal(clockTimeOf(Date.UTC(2026, 10, 25, 12, 5), 'Asia/Tokyo'), '21:05')
})

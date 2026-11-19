import assert from 'node:assert/strict'
import { test } from 'node:test'
import { clockOffsetMsOf } from '../../app/utils/server-clock.ts'

test('places the server time at the midpoint of the round trip', () => {
  assert.equal(clockOffsetMsOf([{ sentAtMs: 1_000, serverMs: 6_050, receivedAtMs: 1_100 }]), 5_000)
})

test('gives a negative offset when the device clock runs ahead of the server', () => {
  assert.equal(clockOffsetMsOf([{ sentAtMs: 10_000, serverMs: 5_050, receivedAtMs: 10_100 }]), -5_000)
})

test('trusts the sample with the shortest round trip', () => {
  const samples = [
    { sentAtMs: 1_000, serverMs: 6_400, receivedAtMs: 1_400 },
    { sentAtMs: 2_000, serverMs: 7_020, receivedAtMs: 2_040 },
    { sentAtMs: 3_000, serverMs: 7_950, receivedAtMs: 3_100 }
  ]

  assert.equal(clockOffsetMsOf(samples), 5_000)
})

test('keeps the first of two samples with the same round trip', () => {
  const samples = [
    { sentAtMs: 1_000, serverMs: 6_050, receivedAtMs: 1_100 },
    { sentAtMs: 2_000, serverMs: 7_060, receivedAtMs: 2_100 }
  ]

  assert.equal(clockOffsetMsOf(samples), 5_000)
})

test('rounds the offset to a whole millisecond, so the times it corrects stay whole', () => {
  assert.equal(clockOffsetMsOf([{ sentAtMs: 1_000, serverMs: 2_000, receivedAtMs: 1_003 }]), 999)
})

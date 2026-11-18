import assert from 'node:assert/strict'
import { test } from 'node:test'
import { formatPairingCode } from '../../app/utils/pairing-code.ts'

test('splits a pairing code into two groups of four characters for reading', () => {
  assert.equal(formatPairingCode('K7QM4XPA'), 'K7QM 4XPA')
})

test('leaves an empty pairing code empty', () => {
  assert.equal(formatPairingCode(''), '')
})

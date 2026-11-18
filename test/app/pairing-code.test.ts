import assert from 'node:assert/strict'
import { test } from 'node:test'
import { formatPairingCode, normalizePairingCode } from '../../app/utils/pairing-code.ts'

test('splits a pairing code into two groups of four characters for reading', () => {
  assert.equal(formatPairingCode('K7QM4XPA'), 'K7QM 4XPA')
})

test('leaves an empty pairing code empty', () => {
  assert.equal(formatPairingCode(''), '')
})

test('turns a typed pairing code into its stored form, whatever its case, spaces and dashes', () => {
  assert.deepEqual([' k7qm 4xpa ', 'K7QM-4XPA', 'k7qm4xpa'].map(normalizePairingCode), ['K7QM4XPA', 'K7QM4XPA', 'K7QM4XPA'])
})

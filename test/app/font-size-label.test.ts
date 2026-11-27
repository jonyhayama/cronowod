import assert from 'node:assert/strict'
import { test } from 'node:test'
import { fontSizeLabelOf } from '../../app/utils/font-size-label.ts'

test('labels the size the TV shows with one decimal', () => {
  assert.equal(fontSizeLabelOf(7.5), '7,5')
})

test('keeps the decimal on a whole size', () => {
  assert.equal(fontSizeLabelOf(6), '6,0')
})

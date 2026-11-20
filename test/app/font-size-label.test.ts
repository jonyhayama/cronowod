import assert from 'node:assert/strict'
import { test } from 'node:test'
import { fontSizeLabelOf } from '../../app/utils/font-size-label.ts'

test('labels a fitted size as automatic, with the size it fitted', () => {
  assert.equal(fontSizeLabelOf(null, 7.5), 'Automático · 7,5')
})

test('labels a chosen size as manual, always with one decimal', () => {
  assert.equal(fontSizeLabelOf(6, 6), 'Manual · 6,0')
})

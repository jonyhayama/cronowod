import assert from 'node:assert/strict'
import { test } from 'node:test'
import { isUuid } from '../../app/utils/uuid.ts'

test('accepts a uuid in either letter case', () => {
  assert.equal(isUuid('00000000-0000-4000-8000-00000000A401'), true)
  assert.equal(isUuid('00000000-0000-4000-8000-00000000a401'), true)
})

test('rejects text that is not shaped like a uuid', () => {
  assert.equal(isUuid('abc'), false)
  assert.equal(isUuid(''), false)
  assert.equal(isUuid('00000000-0000-4000-8000-00000000a401-extra'), false)
})

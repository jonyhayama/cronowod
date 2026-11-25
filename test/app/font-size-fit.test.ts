import assert from 'node:assert/strict'
import { test } from 'node:test'
import { largestFittingSize, steppedSize, WORKOUT_FONT_SIZE_RANGE } from '../../app/utils/font-size-fit.ts'

const RANGE = { min: 2, max: 12, step: 0.5 }

const fitsUpTo = (largest: number) => (size: number) => size <= largest

const sizesTriedToFind = (range: typeof RANGE, largest: number) => {
  const tried: number[] = []
  largestFittingSize(range, (size) => {
    tried.push(size)
    return size <= largest
  })
  return tried
}

test('sizes workout text on the TV from 2 to 12 in steps of 0.5', () => {
  assert.deepEqual(WORKOUT_FONT_SIZE_RANGE, { min: 2, max: 12, step: 0.5 })
})

test('finds the largest step of the range that fits', () => {
  assert.equal(largestFittingSize(RANGE, fitsUpTo(7.3)), 7)
})

test('finds the maximum when every size fits', () => {
  assert.equal(largestFittingSize(RANGE, fitsUpTo(40)), 12)
})

test('finds the minimum when only the minimum fits', () => {
  assert.equal(largestFittingSize(RANGE, fitsUpTo(2)), 2)
})

test('falls back to the minimum when no size fits', () => {
  assert.equal(largestFittingSize(RANGE, fitsUpTo(1)), 2)
})

test('halves the sizes left to try with every measurement', () => {
  assert.deepEqual(sizesTriedToFind(RANGE, 7.3), [7, 9.5, 8, 7.5])
})

test('measures at most five of the 21 sizes in the range', () => {
  const largestSizes = Array.from({ length: 23 }, (_, index) => 1.5 + index * 0.5)

  assert.equal(Math.max(...largestSizes.map(largest => sizesTriedToFind(RANGE, largest).length)), 5)
})

test('steps a size up or down by whole steps', () => {
  assert.deepEqual([steppedSize(RANGE, 7, 1), steppedSize(RANGE, 7, -1), steppedSize(RANGE, 7, 2)], [7.5, 6.5, 8])
})

test('keeps a stepped size within the range', () => {
  assert.deepEqual([steppedSize(RANGE, 12, 1), steppedSize(RANGE, 2, -1)], [12, 2])
})

test('steps by tenths to the tenth itself, without binary rounding error', () => {
  const tenths = { min: 1.1, max: 1.8, step: 0.1 }

  assert.deepEqual(
    [steppedSize(tenths, 1.1, 1), steppedSize(tenths, 1.2, -1), steppedSize(tenths, 1.3, 1), steppedSize(tenths, 1.6, 1)],
    [1.2, 1.1, 1.4, 1.7]
  )
})

test('keeps a size between steps off the steps as it steps', () => {
  assert.deepEqual([steppedSize(RANGE, 7.25, 1), steppedSize(RANGE, 7.25, -1)], [7.75, 6.75])
})

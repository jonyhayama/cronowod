import assert from 'node:assert/strict'
import { test } from 'node:test'
import { benchmarkGroupsOf, benchmarksMatching } from '../../app/utils/benchmark-picker.ts'
import type { Benchmark } from '../../shared/utils/benchmarks.ts'

const benchmarkOf = (category: Benchmark['category'], name: string): Benchmark => ({ category, name, description: '', timer: { type: 'for_time' } })

const FRAN = benchmarkOf('girls', 'Fran')
const GRACE = benchmarkOf('girls', 'Grace')
const MR_JOSHUA = benchmarkOf('heroes', 'Mr. Joshua')
const RENE = benchmarkOf('heroes', 'René')
const FILTHY_50 = benchmarkOf('notables', 'Filthy 50')
const LIBRARY = [FRAN, GRACE, MR_JOSHUA, RENE, FILTHY_50]

test('finds the benchmarks whose name holds the search, whatever its case', () => {
  assert.deepEqual([benchmarksMatching(LIBRARY, 'fran', null), benchmarksMatching(LIBRARY, 'RAC', null)], [[FRAN], [GRACE]])
})

test('finds a name with accents from a search without them, and the other way round', () => {
  assert.deepEqual([benchmarksMatching(LIBRARY, 'rene', null), benchmarksMatching(LIBRARY, 'grâcé', null)], [[RENE], [GRACE]])
})

test('finds a name by a word in its middle', () => {
  assert.deepEqual(benchmarksMatching(LIBRARY, 'joshua', null), [MR_JOSHUA])
})

test('ignores the spaces around a search', () => {
  assert.deepEqual(benchmarksMatching(LIBRARY, '  fran ', null), [FRAN])
})

test('lists every benchmark for an empty search', () => {
  assert.deepEqual(benchmarksMatching(LIBRARY, ' ', null), LIBRARY)
})

test('keeps only the benchmarks of the chosen category', () => {
  assert.deepEqual(benchmarksMatching(LIBRARY, '', 'heroes'), [MR_JOSHUA, RENE])
})

test('keeps only the benchmarks of the chosen category that match the search', () => {
  assert.deepEqual([benchmarksMatching(LIBRARY, 'r', 'girls'), benchmarksMatching(LIBRARY, 'fran', 'heroes')], [[FRAN, GRACE], []])
})

test('groups benchmarks by category in the order of the library, leaving out categories with none', () => {
  assert.deepEqual(benchmarkGroupsOf([FRAN, FILTHY_50, GRACE]), [
    { category: 'girls', label: 'Girls', benchmarks: [FRAN, GRACE] },
    { category: 'notables', label: 'Notables', benchmarks: [FILTHY_50] }
  ])
})

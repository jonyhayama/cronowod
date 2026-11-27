import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { BENCHMARK_CATEGORIES, benchmarksOf, InvalidBenchmarkError } from '../../shared/utils/benchmarks.ts'
import { timerConfigErrorsOf } from '../../shared/utils/timer-validation.ts'

const HEADER = 'category,name,description,timer_type,rounds,duration_seconds,cap_seconds,interval_seconds,work_seconds,rest_seconds,source_url,notes'

const csvOf = (...rows: string[]) => [HEADER, ...rows].join('\n')

const LIBRARY_CSV = readFileSync(new URL('../../shared/data/benchmarks.csv', import.meta.url), 'utf8')

test('reads a benchmark of each timer type from its columns', () => {
  const csv = csvOf(
    'girls,Fran,"21-15-9 repetições de:\nThrusters (43/30 kg)\nPull-ups",for_time,,,,,,,https://www.crossfit.com/benchmark/fran,',
    'heroes,Murph,Com colete,for_time,,,4200,,,,,Cap de 70 min',
    'girls,Cindy,AMRAP 20 minutos,amrap,,1200,,,,,,',
    'girls,Chelsea,EMOM 30,emom,30,,,60,,,,',
    'notables,Tabata Something Else,Tabata,tabata,32,,,,20,10,,'
  )

  assert.deepEqual(benchmarksOf(csv), [
    { category: 'girls', name: 'Fran', description: '21-15-9 repetições de:\nThrusters (43/30 kg)\nPull-ups', timer: { type: 'for_time' } },
    { category: 'heroes', name: 'Murph', description: 'Com colete', timer: { type: 'for_time', capSeconds: 4200 } },
    { category: 'girls', name: 'Cindy', description: 'AMRAP 20 minutos', timer: { type: 'amrap', durationSeconds: 1200 } },
    { category: 'girls', name: 'Chelsea', description: 'EMOM 30', timer: { type: 'emom', rounds: 30, intervalSeconds: 60 } },
    { category: 'notables', name: 'Tabata Something Else', description: 'Tabata', timer: { type: 'tabata', rounds: 32, workSeconds: 20, restSeconds: 10 } }
  ])
})

test('finds each column by its header, wherever a spreadsheet moved it', () => {
  const csv = 'notes,timer_type,duration_seconds,name,category,description,rounds,cap_seconds,interval_seconds,work_seconds,rest_seconds\n,amrap,1200,Cindy,girls,AMRAP 20 minutos,,,,,'

  assert.deepEqual(benchmarksOf(csv), [{ category: 'girls', name: 'Cindy', description: 'AMRAP 20 minutos', timer: { type: 'amrap', durationSeconds: 1200 } }])
})

test('reads a library with only its header as no benchmarks', () => {
  assert.deepEqual(benchmarksOf(`${HEADER}\n`), [])
})

test('rejects a library missing a column the app reads', () => {
  assert.throws(() => benchmarksOf('category,name,description\ngirls,Fran,21-15-9'), new InvalidBenchmarkError('missing columns: timer_type, rounds, duration_seconds, cap_seconds, interval_seconds, work_seconds, rest_seconds'))
})

test('rejects a row with more or fewer fields than the header, naming its spreadsheet row', () => {
  assert.throws(() => benchmarksOf(csvOf('girls,Cindy,AMRAP 20 minutos,amrap,,1200,,,,,,', 'girls,Fran')), new InvalidBenchmarkError('row 3: 2 fields where the header has 12'))
})

test('rejects a category the library does not have', () => {
  assert.throws(() => benchmarksOf(csvOf('boys,Bob,10 burpees,for_time,,,,,,,,')), new InvalidBenchmarkError('row 2: unknown category "boys"'))
})

test('rejects a timer type the app does not have', () => {
  assert.throws(() => benchmarksOf(csvOf('girls,Gwen,Clean and jerk,max_load,,,,,,,,')), new InvalidBenchmarkError('row 2: unknown timer type "max_load"'))
})

test('rejects a timer value that is not a whole number of rounds or seconds', () => {
  assert.throws(() => benchmarksOf(csvOf('girls,Cindy,AMRAP 20 minutos,amrap,,20:00,,,,,,')), new InvalidBenchmarkError('row 2: duration_seconds "20:00" is not a whole number'))
})

test('rejects a value in a timer column that the timer type does not take', () => {
  assert.throws(() => benchmarksOf(csvOf('girls,Cindy,AMRAP 20 minutos,amrap,20,1200,,60,,,,')), new InvalidBenchmarkError('row 2: amrap takes no rounds, interval_seconds'))
})

test('reads every row of the library', () => {
  assert.equal(benchmarksOf(LIBRARY_CSV).length, 311)
})

test('gives every benchmark in the library a timer the app accepts', () => {
  assert.deepEqual(benchmarksOf(LIBRARY_CSV).filter(({ timer }) => timerConfigErrorsOf(timer).length).map(({ name }) => name), [])
})

test('names every benchmark in the library differently', () => {
  const names = benchmarksOf(LIBRARY_CSV).map(({ name }) => name.toLocaleLowerCase('pt-BR'))

  assert.deepEqual(names.filter((name, index) => names.indexOf(name) !== index), [])
})

test('files 43 girls, 254 heroes and 14 notables in the library, and nothing else', () => {
  const categories = benchmarksOf(LIBRARY_CSV).map(({ category }) => category)
  const counts = Object.fromEntries([...new Set(categories)].map(category => [category, categories.filter(other => other === category).length]))

  assert.deepEqual(counts, { girls: 43, heroes: 254, notables: 14 })
})

test('keeps the library sorted by category, then by name', () => {
  const library = benchmarksOf(LIBRARY_CSV)
  const sorted = library.toSorted((first, second) =>
    BENCHMARK_CATEGORIES.indexOf(first.category) - BENCHMARK_CATEGORIES.indexOf(second.category) || first.name.localeCompare(second.name, 'pt-BR'))

  assert.deepEqual(library.map(({ name }) => name), sorted.map(({ name }) => name))
})

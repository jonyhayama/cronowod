import { csvRecordsOf } from './csv.ts'
import { isTimerType, timerFieldsOf } from './timer-validation.ts'
import type { TimerConfig } from './timer-config.ts'
import type { TimerNumberField } from './timer-validation.ts'

export const BENCHMARK_CATEGORIES = ['girls', 'heroes', 'notables'] as const

export type BenchmarkCategory = typeof BENCHMARK_CATEGORIES[number]

export interface Benchmark {
  category: BenchmarkCategory
  name: string
  description: string
  timer: TimerConfig
}

export class InvalidBenchmarkError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'InvalidBenchmarkError'
  }
}

interface CsvRow {
  number: number
  values: Record<string, string>
}

const TIMER_COLUMNS: Record<TimerNumberField, string> = {
  rounds: 'rounds',
  durationSeconds: 'duration_seconds',
  capSeconds: 'cap_seconds',
  intervalSeconds: 'interval_seconds',
  workSeconds: 'work_seconds',
  restSeconds: 'rest_seconds'
}

const TIMER_NUMBER_FIELDS = Object.keys(TIMER_COLUMNS) as TimerNumberField[]
const COLUMNS = ['category', 'name', 'description', 'timer_type', ...Object.values(TIMER_COLUMNS)]
const FIRST_RECORD_ROW_NUMBER = 2
const WHOLE_NUMBER_PATTERN = /^\d+$/

const invalidRow = (number: number, problem: string) => new InvalidBenchmarkError(`row ${number}: ${problem}`)

const csvRowOf = (header: string[], record: string[], number: number): CsvRow => {
  if (record.length !== header.length) throw invalidRow(number, `${record.length} fields where the header has ${header.length}`)
  return { number, values: Object.fromEntries(header.map((column, field) => [column, record[field] ?? ''])) }
}

const csvRowsOf = (csv: string) => {
  const [header = [], ...records] = csvRecordsOf(csv)
  const missingColumns = COLUMNS.filter(column => !header.includes(column))
  if (missingColumns.length) throw new InvalidBenchmarkError(`missing columns: ${missingColumns.join(', ')}`)
  return records.map((record, index) => csvRowOf(header, record, index + FIRST_RECORD_ROW_NUMBER))
}

const isBenchmarkCategory = (value: string): value is BenchmarkCategory => BENCHMARK_CATEGORIES.some(category => category === value)

const categoryOf = (row: CsvRow) => {
  const { category = '' } = row.values
  if (!isBenchmarkCategory(category)) throw invalidRow(row.number, `unknown category "${category}"`)
  return category
}

const wholeNumberOf = (row: CsvRow, column: string) => {
  const text = row.values[column] ?? ''
  if (!WHOLE_NUMBER_PATTERN.test(text)) throw invalidRow(row.number, `${column} "${text}" is not a whole number`)
  return Number(text)
}

const timerOf = (row: CsvRow): TimerConfig => {
  const { timer_type: type = '' } = row.values
  if (!isTimerType(type)) throw invalidRow(row.number, `unknown timer type "${type}"`)
  const fields = timerFieldsOf(type)
  const filledFields = TIMER_NUMBER_FIELDS.filter(field => row.values[TIMER_COLUMNS[field]])
  const strayColumns = filledFields.filter(field => !fields.includes(field)).map(field => TIMER_COLUMNS[field])
  if (strayColumns.length) throw invalidRow(row.number, `${type} takes no ${strayColumns.join(', ')}`)
  return { type, ...Object.fromEntries(filledFields.map(field => [field, wholeNumberOf(row, TIMER_COLUMNS[field])])) } as TimerConfig
}

const benchmarkOf = (row: CsvRow): Benchmark => ({
  category: categoryOf(row),
  name: row.values.name ?? '',
  description: row.values.description ?? '',
  timer: timerOf(row)
})

export const benchmarksOf = (csv: string) => csvRowsOf(csv).map(benchmarkOf)

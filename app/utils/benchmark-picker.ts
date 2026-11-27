import { BENCHMARK_CATEGORIES } from '../../shared/utils/benchmarks.ts'
import type { Benchmark, BenchmarkCategory } from '../../shared/utils/benchmarks.ts'

export const BENCHMARK_CATEGORY_LABELS: Record<BenchmarkCategory, string> = {
  girls: 'Girls',
  heroes: 'Heroes',
  notables: 'Notables'
}

const COMBINING_MARKS_PATTERN = /\p{M}/gu

const searchableTextOf = (text: string) => text.normalize('NFD').replace(COMBINING_MARKS_PATTERN, '').toLocaleLowerCase('pt-BR')

export const benchmarksMatching = (benchmarks: Benchmark[], search: string, category: BenchmarkCategory | null) => {
  const query = searchableTextOf(search.trim())
  return benchmarks.filter(benchmark => (!category || benchmark.category === category) && searchableTextOf(benchmark.name).includes(query))
}

export const benchmarkGroupsOf = (benchmarks: Benchmark[]) => BENCHMARK_CATEGORIES
  .map(category => ({ category, label: BENCHMARK_CATEGORY_LABELS[category], benchmarks: benchmarks.filter(benchmark => benchmark.category === category) }))
  .filter(group => group.benchmarks.length)

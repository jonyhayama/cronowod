export const useBenchmarks = () => {
  const list = async () => {
    const { default: csv } = await import('#shared/data/benchmarks.csv?raw')
    return benchmarksOf(csv)
  }

  return { list }
}

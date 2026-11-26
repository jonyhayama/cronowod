export type DescriptionLine
  = | { kind: 'line', text: string, banded: boolean }
    | { kind: 'gap' }

const isBlank = (line: string) => line.trim() === ''

const trimmedOfBlankEnds = (lines: string[]) => {
  const first = lines.findIndex(line => !isBlank(line))
  if (first === -1) return []
  const last = lines.findLastIndex(line => !isBlank(line))
  return lines.slice(first, last + 1)
}

export const descriptionLinesOf = (description: string): DescriptionLine[] => {
  let nonBlankCount = 0
  return trimmedOfBlankEnds(description.split(/\r?\n/)).map((line): DescriptionLine => {
    if (isBlank(line)) return { kind: 'gap' }
    return { kind: 'line', text: line, banded: nonBlankCount++ % 2 === 0 }
  })
}

export const compactDescriptionOf = (description: string) =>
  description.split(/\r?\n/).filter(line => !isBlank(line)).join('\n')

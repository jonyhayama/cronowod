export class CsvSyntaxError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'CsvSyntaxError'
  }
}

interface Field {
  value: string
  end: number
}

const QUOTE = '"'
const ESCAPED_QUOTE = '""'
const SEPARATOR = ','
const RECORD_BREAKS = ['\r\n', '\n']
const BYTE_ORDER_MARK = '﻿'
const UNQUOTED_FIELD_PATTERN = /[^",\r\n]*/y

const quotedFieldAt = (text: string, start: number): Field => {
  let value = ''
  let index = start + QUOTE.length
  for (;;) {
    const quote = text.indexOf(QUOTE, index)
    if (quote === -1) throw new CsvSyntaxError(`unclosed quote at position ${start}`)
    value += text.slice(index, quote)
    if (!text.startsWith(ESCAPED_QUOTE, quote)) return { value, end: quote + QUOTE.length }
    value += QUOTE
    index = quote + ESCAPED_QUOTE.length
  }
}

const unquotedFieldAt = (text: string, start: number): Field => {
  UNQUOTED_FIELD_PATTERN.lastIndex = start
  const [value = ''] = UNQUOTED_FIELD_PATTERN.exec(text) ?? []
  return { value, end: start + value.length }
}

const fieldAt = (text: string, start: number) => text.startsWith(QUOTE, start) ? quotedFieldAt(text, start) : unquotedFieldAt(text, start)

const delimiterAt = (text: string, index: number) => {
  if (index === text.length) return ''
  const delimiter = [SEPARATOR, ...RECORD_BREAKS].find(candidate => text.startsWith(candidate, index))
  if (delimiter === undefined) throw new CsvSyntaxError(`unexpected character at position ${index}`)
  return delimiter
}

const withoutByteOrderMark = (text: string) => text.startsWith(BYTE_ORDER_MARK) ? text.slice(BYTE_ORDER_MARK.length) : text

export const csvRecordsOf = (csv: string): string[][] => {
  const text = withoutByteOrderMark(csv)
  const records: string[][] = []
  let record: string[] = []
  let index = 0
  while (index < text.length) {
    const { value, end } = fieldAt(text, index)
    const delimiter = delimiterAt(text, end)
    record.push(value)
    index = end + delimiter.length
    if (delimiter === SEPARATOR) continue
    records.push(record)
    record = []
  }
  const endedOnSeparator = record.length > 0
  return endedOnSeparator ? [...records, [...record, '']] : records
}

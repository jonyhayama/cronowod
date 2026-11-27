const CALENDAR_DAY_PATTERN = /^\d{4}-\d{2}-\d{2}$/

const twoDigits = (value: number) => String(value).padStart(2, '0')

const calendarDayFrom = (year: number, month: number, day: number) => `${String(year).padStart(4, '0')}-${twoDigits(month)}-${twoDigits(day)}`

const utcMidnightOf = (calendarDay: string) => {
  const [year = 0, month = 1, day = 1] = calendarDay.split('-').map(Number)
  const date = new Date(0)
  date.setUTCFullYear(year, month - 1, day)
  return date
}

const calendarDayOfUtcMidnight = (date: Date) => calendarDayFrom(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate())

export const calendarDayOf = (moment: Date) => calendarDayFrom(moment.getFullYear(), moment.getMonth() + 1, moment.getDate())

export const parseCalendarDay = (value: unknown) =>
  typeof value === 'string' && CALENDAR_DAY_PATTERN.test(value) && calendarDayOfUtcMidnight(utcMidnightOf(value)) === value ? value : null

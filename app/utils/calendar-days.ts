const CALENDAR_DAY_PATTERN = /^\d{4}-\d{2}-\d{2}$/
export const DAYS_IN_WEEK = 7
const WEEKDAY_LABELS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']
const TODAY_LABEL = 'Hoje'
const MONTH_LABELS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']

const twoDigits = (value: number) => String(value).padStart(2, '0')

const calendarDayFrom = (year: number, month: number, day: number) => `${String(year).padStart(4, '0')}-${twoDigits(month)}-${twoDigits(day)}`

const utcMidnightOf = (calendarDay: string, daysLater = 0) => {
  const [year = 0, month = 1, day = 1] = calendarDay.split('-').map(Number)
  const date = new Date(0)
  date.setUTCFullYear(year, month - 1, day + daysLater)
  return date
}

const calendarDayOfUtcMidnight = (date: Date) => calendarDayFrom(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate())

export const calendarDayOf = (moment: Date) => calendarDayFrom(moment.getFullYear(), moment.getMonth() + 1, moment.getDate())

export const parseCalendarDay = (value: unknown) =>
  typeof value === 'string' && CALENDAR_DAY_PATTERN.test(value) && calendarDayOfUtcMidnight(utcMidnightOf(value)) === value ? value : null

export const addDays = (calendarDay: string, count: number) => calendarDayOfUtcMidnight(utcMidnightOf(calendarDay, count))

const daysSinceMondayOf = (calendarDay: string) => (utcMidnightOf(calendarDay).getUTCDay() + DAYS_IN_WEEK - 1) % DAYS_IN_WEEK

export const weekStartOf = (calendarDay: string) => addDays(calendarDay, -daysSinceMondayOf(calendarDay))

export const weekDaysOf = (weekStart: string) => Array.from({ length: DAYS_IN_WEEK }, (_, index) => addDays(weekStart, index))

export const dayLabelOf = (calendarDay: string) => {
  const date = utcMidnightOf(calendarDay)
  return `${WEEKDAY_LABELS[date.getUTCDay()]} ${date.getUTCDate()}`
}

export const todayLabelOf = (today: string) => `${TODAY_LABEL} · ${dayLabelOf(today).toLocaleLowerCase('pt-BR')}`

const dayAndMonthOf = (date: Date) => `${date.getUTCDate()} ${MONTH_LABELS[date.getUTCMonth()]}`

export const weekRangeLabelOf = (weekStart: string, today: string) => {
  const first = utcMidnightOf(weekStart)
  const last = utcMidnightOf(weekStart, DAYS_IN_WEEK - 1)
  const year = last.getUTCFullYear()
  if (first.getUTCFullYear() !== year) return `${dayAndMonthOf(first)} ${first.getUTCFullYear()} – ${dayAndMonthOf(last)} ${year}`
  const range = first.getUTCMonth() === last.getUTCMonth() ? `${first.getUTCDate()}–${dayAndMonthOf(last)}` : `${dayAndMonthOf(first)} – ${dayAndMonthOf(last)}`
  return year === utcMidnightOf(today).getUTCFullYear() ? range : `${range} ${year}`
}

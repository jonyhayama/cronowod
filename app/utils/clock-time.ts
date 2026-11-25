const CLOCK_LOCALE = 'pt-BR'

const clockFormatOf = (timeZone?: string) =>
  new Intl.DateTimeFormat(CLOCK_LOCALE, {
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZone
  })

const DEVICE_CLOCK_FORMAT = clockFormatOf()

export const clockTimeOf = (epochMs: number, timeZone?: string) =>
  (timeZone ? clockFormatOf(timeZone) : DEVICE_CLOCK_FORMAT).format(epochMs)

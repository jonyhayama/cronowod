const SECONDS_PER_MINUTE = 60

const twoDigits = (value: number) => String(value).padStart(2, '0')

export const formatTimerSeconds = (seconds: number) =>
  `${twoDigits(Math.floor(seconds / SECONDS_PER_MINUTE))}:${twoDigits(seconds % SECONDS_PER_MINUTE)}`

export const timerDigitsOf = (display: TimerDisplay) =>
  display.phase === 'lead_in' ? String(display.seconds) : formatTimerSeconds(display.seconds)

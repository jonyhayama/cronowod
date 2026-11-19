const SECONDS_PER_MINUTE = 60
const DURATION_TEXT_PATTERN = /^(\d+):([0-5]\d)$/

export const durationTextOf = (seconds: number) =>
  `${Math.floor(seconds / SECONDS_PER_MINUTE)}:${String(seconds % SECONDS_PER_MINUTE).padStart(2, '0')}`

export const secondsOfDurationText = (text: string) => {
  const match = DURATION_TEXT_PATTERN.exec(text.trim())
  return match ? Number(match[1]) * SECONDS_PER_MINUTE + Number(match[2]) : null
}

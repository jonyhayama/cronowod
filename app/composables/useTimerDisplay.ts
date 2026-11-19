const TIMER_TICK_MS = 50

export const useTimerDisplay = (
  timer: MaybeRefOrGetter<TimerConfig | null>,
  timerState: MaybeRefOrGetter<TimerState>,
  offsetMs: MaybeRefOrGetter<number>
) => {
  const { nowMs, refresh } = useNowMs(TIMER_TICK_MS)
  watch([() => toValue(timer), () => toValue(timerState)], refresh, { flush: 'sync' })

  const display = computed<TimerDisplay | null>((previous) => {
    const shownTimer = toValue(timer)
    if (!shownTimer) return null
    const current = timerDisplayOf(shownTimer, toValue(timerState), nowMs.value + toValue(offsetMs))
    return previous && sameTimerDisplay(previous, current) ? previous : current
  })

  return { nowMs, display }
}

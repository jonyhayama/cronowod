import { useIntervalFn } from '@vueuse/core'

export const useNowMs = (intervalMs: number) => {
  const nowMs = shallowRef(Date.now())
  const refresh = () => {
    nowMs.value = Date.now()
  }
  useIntervalFn(refresh, intervalMs)
  return { nowMs, refresh }
}

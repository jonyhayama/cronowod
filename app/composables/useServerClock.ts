import { useDocumentVisibility, useIntervalFn } from '@vueuse/core'

const CLOCK_SAMPLES_PER_SYNC = 3
const CLOCK_RESYNC_INTERVAL_MS = 60 * MS_PER_SECOND

export const useServerClock = () => {
  const supabase = useSupabase()
  const session = useSession()

  const offsetMs = shallowRef(0)
  const synced = shallowRef(false)

  let syncing: Promise<void> | null = null

  const sampleClock = async (): Promise<ClockSample> => {
    const sentAtMs = Date.now()
    const { data, error } = await supabase.rpc('server_now')
    const receivedAtMs = Date.now()
    if (error) throw new AppError(error.code, { cause: error })
    const serverMs = Date.parse(data)
    if (Number.isNaN(serverMs)) throw new AppError(UNEXPECTED_ERROR)
    return { sentAtMs, serverMs, receivedAtMs }
  }

  const samplesOf = async (count: number): Promise<ClockSample[]> =>
    count > 0 ? [await sampleClock(), ...await samplesOf(count - 1)] : []

  const measure = async () => {
    offsetMs.value = clockOffsetMsOf(await samplesOf(CLOCK_SAMPLES_PER_SYNC))
    synced.value = true
  }

  const sync = () => {
    syncing ??= measure().finally(() => {
      syncing = null
    })
    return syncing
  }

  const resync = () => {
    if (session.value) sync().catch(() => undefined)
  }

  const syncedNowMs = async () => {
    if (!synced.value) await sync()
    return Date.now() + offsetMs.value
  }

  watch(() => session.value?.user.id, resync, { immediate: true })

  watch(useDocumentVisibility(), (visibility) => {
    if (visibility === 'visible') resync()
  })

  useIntervalFn(resync, CLOCK_RESYNC_INTERVAL_MS)

  return { offsetMs: readonly(offsetMs), resync, syncedNowMs }
}

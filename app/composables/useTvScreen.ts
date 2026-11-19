import type { Tables } from '#shared/types/database'

type PairingCodeRow = Tables<'pairing_codes'>

export interface ShownPairingCode {
  code: string
  replacedAtMs: number
}

export type TvStage = 'coach_signed_in' | 'signing_in' | 'connecting' | 'unpaired' | 'paired'

const PAIRING_CODE_REFRESH_LEAD_MS = 30 * MS_PER_SECOND
const RETRY_DELAY_MS = 5 * MS_PER_SECOND
const FOREIGN_KEY_VIOLATION = '23503'

const replacedAtMsOf = (pairingCode: PairingCodeRow, receivedAtMs: number) =>
  receivedAtMs + Date.parse(pairingCode.expires_at) - Date.parse(pairingCode.created_at) - PAIRING_CODE_REFRESH_LEAD_MS

export const useTvScreen = (onConnected: () => void) => {
  const supabase = useSupabase()
  const session = useSession()

  const screen = shallowRef<ScreenRow | null>()
  const pairingCode = shallowRef<ShownPairingCode | null>(null)

  const deviceUserId = computed(() => session.value?.user.is_anonymous ? session.value.user.id : null)

  const stage = computed<TvStage>(() => {
    if (session.value && !session.value.user.is_anonymous) return 'coach_signed_in'
    if (!deviceUserId.value) return 'signing_in'
    if (screen.value) return 'paired'
    if (pairingCode.value) return 'unpaired'
    return 'connecting'
  })

  let pairingCodeTimer: ReturnType<typeof setTimeout> | undefined
  let retryTimer: ReturnType<typeof setTimeout> | undefined
  let changesSeen = 0

  const clearTimers = () => {
    clearTimeout(pairingCodeTimer)
    clearTimeout(retryTimer)
  }

  const retryOnFailure = (step: () => Promise<void>) => {
    const userId = deviceUserId.value
    step().catch(() => {
      if (deviceUserId.value === userId) retryTimer = setTimeout(() => retryOnFailure(step), RETRY_DELAY_MS)
    })
  }

  const readOwnScreen = async (userId: string) => {
    const { data, error } = await supabase.from('screens').select().eq('device_user_id', userId).maybeSingle()
    if (error) throw new AppError(error.code, { cause: error })
    return data
  }

  const createPairingCode = async () => {
    const { data, error } = await supabase.rpc('create_pairing_code')
    // The code references the device user, so this only fails when that user was deleted while its session lives on
    if (error?.code === FOREIGN_KEY_VIOLATION) await supabase.auth.signOut({ scope: 'local' })
    if (error) throw new AppError(error.code, { cause: error })
    return data
  }

  const showPairingCode = async () => {
    const created = await createPairingCode()
    if (screen.value) return
    pairingCode.value = { code: created.code, replacedAtMs: replacedAtMsOf(created, Date.now()) }
    pairingCodeTimer = setTimeout(() => retryOnFailure(showPairingCode), pairingCode.value.replacedAtMs - Date.now())
  }

  const showsUsablePairingCode = () => !!pairingCode.value && pairingCode.value.replacedAtMs > Date.now()

  const show = async (row: ScreenRow | null) => {
    screen.value = row
    if (!row && showsUsablePairingCode()) return
    clearTimers()
    if (row) pairingCode.value = null
    else await showPairingCode()
  }

  const resync = async () => {
    const userId = deviceUserId.value
    if (!userId) return
    const seenBeforeReading = changesSeen
    const row = await readOwnScreen(userId)
    // A change that arrived while reading is newer than what was read
    if (changesSeen === seenBeforeReading) await show(row)
  }

  useScreenChanges(() => deviceUserId.value && `device_user_id=eq.${deviceUserId.value}`, {
    connected: () => {
      onConnected()
      retryOnFailure(resync)
    },
    changed: (change) => {
      changesSeen += 1
      retryOnFailure(() => show(change.eventType === 'DELETE' ? null : change.new))
    }
  })

  watch(deviceUserId, () => {
    clearTimers()
    screen.value = undefined
    pairingCode.value = null
  })

  onScopeDispose(clearTimers)

  const signInAnonymously = async (captchaToken: string) => {
    const { data, error } = await supabase.auth.signInAnonymously({ options: { captchaToken } })
    if (error) throw new AppError(error.code ?? UNEXPECTED_ERROR, { cause: error })
    session.value = data.session
  }

  return { stage, screen, pairingCode, signInAnonymously }
}

import type { Json } from '#shared/types/database'

const toJson = (state: ScreenState) => state as unknown as NonNullable<Json>

export const useScreenRemote = (screenId: string, onConnected: () => void) => {
  const supabase = useSupabase()

  const screen = shallowRef<ScreenRow | null>()

  const hasValidId = isUuid(screenId)

  const read = async () => {
    if (!hasValidId) return null
    const { data, error } = await supabase.from('screens').select().eq('id', screenId).maybeSingle()
    if (error) throw new AppError(error.code, { cause: error })
    return data
  }

  const isOlderThanShown = (row: ScreenRow) =>
    !!screen.value && Date.parse(row.updated_at) < Date.parse(screen.value.updated_at)

  const show = (row: ScreenRow | null) => {
    if (!row || !isOlderThanShown(row)) screen.value = row
  }

  const reload = async () => show(await read())

  useScreenChanges(hasValidId ? `id=eq.${screenId}` : null, {
    connected: onConnected,
    changed: change => show(change.eventType === 'DELETE' ? null : change.new)
  })

  const writeIfUnchanged = async (seen: ScreenRow, state: ScreenState) => {
    const { data, error } = await supabase
      .from('screens')
      .update({ state: toJson(state) })
      .eq('id', screenId)
      .eq('updated_at', seen.updated_at)
      .select()
    if (error) throw new AppError(error.code, { cause: error })
    return data[0] ?? null
  }

  const write = async (seen: ScreenRow, state: ScreenState) => {
    if (invalidScreenStateFieldsOf(state).length) throw new AppError(INVALID_SCREEN_STATE)
    const written = await writeIfUnchanged(seen, state)
    if (written) return show(written)
    const current = await read()
    screen.value = current
    throw new AppError(current ? SCREEN_CHANGED : NOT_ALLOWED)
  }

  return { screen, reload, write }
}

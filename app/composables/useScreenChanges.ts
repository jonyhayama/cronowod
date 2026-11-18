import type { RealtimePostgresChangesPayload } from '@supabase/supabase-js'
import type { Tables } from '#shared/types/database'

export type ScreenRow = Tables<'screens'>

export type ScreenChange = RealtimePostgresChangesPayload<ScreenRow>

interface ScreenChangeHandlers {
  connected: () => void
  changed: (change: ScreenChange) => void
}

export const useScreenChanges = (filter: MaybeRefOrGetter<string | null>, handlers: ScreenChangeHandlers) => {
  const supabase = useSupabase()

  const subscribe = (screenFilter: string) => {
    const channel = supabase
      .channel(`screens:${screenFilter}`)
      .on<ScreenRow>('postgres_changes', { event: '*', schema: 'public', table: 'screens', filter: screenFilter }, handlers.changed)
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') handlers.connected()
      })
    return () => supabase.removeChannel(channel)
  }

  watch(() => toValue(filter), (screenFilter, _previous, onCleanup) => {
    if (screenFilter) onCleanup(subscribe(screenFilter))
  }, { immediate: true })
}

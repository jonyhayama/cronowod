import type { Session } from '@supabase/supabase-js'

export const useSession = () => useState<Session | null>('supabase-session', () => null)

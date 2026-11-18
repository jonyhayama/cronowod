import { createClient } from '@supabase/supabase-js'
import type { Database } from '#shared/types/database'

export default defineNuxtPlugin(async () => {
  const { supabaseUrl, supabasePublishableKey } = useRuntimeConfig().public
  const supabase = createClient<Database>(supabaseUrl, supabasePublishableKey)

  const session = useSession()
  session.value = (await supabase.auth.getSession()).data.session
  supabase.auth.onAuthStateChange((_event, current) => {
    session.value = current
  })

  return { provide: { supabase } }
})

export const useSupabase = () => useNuxtApp().$supabase

export type AppSupabaseClient = ReturnType<typeof useSupabase>

export const useScreens = () => {
  const supabase = useSupabase()

  const list = async (gymId: string) => {
    const { data, error } = await supabase.from('screens').select().eq('gym_id', gymId)
    if (error) throw new AppError(error.code, { cause: error })
    return data
  }

  const claim = async (gymId: string, code: string, screenName: string) => {
    const { error } = await supabase.rpc('claim_pairing_code', { gym_id: gymId, code, screen_name: screenName })
    if (error) throw new AppError(error.code, { cause: error })
  }

  const rename = async (screenId: string, name: string) => {
    const { error } = await supabase.rpc('rename_screen', { screen_id: screenId, name })
    if (error) throw new AppError(error.code, { cause: error })
  }

  const unpair = async (screenId: string) => {
    const { data, error } = await supabase.from('screens').delete().eq('id', screenId).select('id')
    if (error) throw new AppError(error.code, { cause: error })
    if (!data.length) throw new AppError(NOT_ALLOWED)
  }

  return { list, claim, rename, unpair }
}

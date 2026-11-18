export interface Membership {
  gymId: string
  gymName: string
  role: MemberRole
  displayName: string
}

export const useMembership = () => {
  const supabase = useSupabase()
  const membership = useState<Membership | null>('membership', () => null)

  const refresh = async (userId: string) => {
    // TODO: let a member of several gyms pick one with a gym switcher, instead of always using the first they joined
    const { data, error } = await supabase
      .from('members')
      .select('gym_id, role, display_name, gyms(name)')
      .eq('user_id', userId)
      .order('created_at')
      .limit(1)
      .maybeSingle()
    if (error) throw new AppError(error.code, { cause: error })

    membership.value = data && { gymId: data.gym_id, gymName: data.gyms.name, role: data.role, displayName: data.display_name }
    return membership.value
  }

  const current = () => {
    if (!membership.value) throw new Error('the access middleware loads the membership before any member page')
    return membership.value
  }

  const clear = () => {
    membership.value = null
  }

  return { membership, refresh, current, clear }
}

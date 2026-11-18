import { FunctionsHttpError } from '@supabase/supabase-js'

export interface GymMember {
  userId: string
  displayName: string
  email: string | null
  role: MemberRole
}

export interface NewCoach {
  displayName: string
  email: string
  role: MemberRole
}

interface MemberRow {
  user_id: string
  display_name: string
  email: string | null
  role: MemberRole
}

const ADMIN_USERS_FUNCTION = 'admin-users'

const errorCodeOf = async (error: unknown): Promise<string> => {
  if (!(error instanceof FunctionsHttpError)) return NETWORK_ERROR
  const body = await error.context.json().catch(() => null)
  return typeof body?.code === 'string' ? body.code : UNEXPECTED_ERROR
}

const invokeAdminUsers = async <Result>(supabase: AppSupabaseClient, body: Record<string, unknown>): Promise<Result> => {
  const { data, error } = await supabase.functions.invoke<Result>(ADMIN_USERS_FUNCTION, { body })
  if (error) throw new AppError(await errorCodeOf(error), { cause: error })
  return data as Result
}

const gymMemberOf = (row: MemberRow): GymMember => ({
  userId: row.user_id,
  displayName: row.display_name,
  email: row.email,
  role: row.role
})

export const useAdminUsers = () => {
  const supabase = useSupabase()

  const listMembers = async (gymId: string) => {
    const { members } = await invokeAdminUsers<{ members: MemberRow[] }>(supabase, { action: 'list_members', gym_id: gymId })
    return members.map(gymMemberOf)
  }

  const createCoach = async (gymId: string, coach: NewCoach) => {
    const created = await invokeAdminUsers<{ temporary_password: string | null }>(supabase, {
      action: 'create_coach',
      gym_id: gymId,
      email: coach.email,
      display_name: coach.displayName,
      role: coach.role
    })
    return created.temporary_password
  }

  const resetPassword = async (gymId: string, userId: string) => {
    const reset = await invokeAdminUsers<{ temporary_password: string }>(supabase, { action: 'reset_password', gym_id: gymId, user_id: userId })
    return reset.temporary_password
  }

  const removeMember = (gymId: string, userId: string) =>
    invokeAdminUsers<{ account_deleted: boolean }>(supabase, { action: 'remove_member', gym_id: gymId, user_id: userId })

  const setOwnPassword = (password: string) =>
    invokeAdminUsers<Record<string, never>>(supabase, { action: 'set_own_password', password })

  const changeRole = async (gymId: string, userId: string, role: MemberRole) => {
    const { data, error } = await supabase.from('members').update({ role }).eq('gym_id', gymId).eq('user_id', userId).select('id')
    if (error) throw new AppError(error.code, { cause: error })
    if (!data.length) throw new AppError(NOT_ALLOWED)
  }

  return { listMembers, createCoach, resetPassword, removeMember, setOwnPassword, changeRole }
}

import type { SupabaseClient } from '@supabase/supabase-js'
import type { Action } from '../action-context.ts'
import { AdminUsersError, failOnDatabaseError } from '../errors.ts'
import { membershipsOf, requireGymAdmin } from '../memberships.ts'
import { uuidOf } from '../request-fields.ts'

const deleteMembership = async (supabase: SupabaseClient, gymId: string, userId: string) => {
  const { data, error } = await supabase
    .from('members')
    .delete()
    .eq('gym_id', gymId)
    .eq('user_id', userId)
    .select('id')
  failOnDatabaseError(error)
  if (!data?.length) throw new AdminUsersError('not_gym_member', 'the user is not a member of the gym')
}

const deleteAccount = async (supabaseAdmin: SupabaseClient, userId: string) => {
  const { error } = await supabaseAdmin.auth.admin.deleteUser(userId)
  if (error) throw error
}

export const removeMember: Action = async (body, { caller, supabase, supabaseAdmin }) => {
  const gymId = uuidOf(body, 'gym_id')
  const userId = uuidOf(body, 'user_id')
  await requireGymAdmin(supabaseAdmin, caller.id, gymId)

  // The caller's own client runs the delete, so the database's admin rules (CWM01, CWM02) see who is asking
  await deleteMembership(supabase, gymId, userId)

  const accountDeleted = (await membershipsOf(supabaseAdmin, userId)).length === 0
  if (accountDeleted) await deleteAccount(supabaseAdmin, userId)
  return { account_deleted: accountDeleted }
}

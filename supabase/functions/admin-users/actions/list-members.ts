import type { SupabaseClient } from '@supabase/supabase-js'
import type { Action } from '../action-context.ts'
import { failOnDatabaseError } from '../errors.ts'
import { requireGymAdmin } from '../memberships.ts'
import { uuidOf } from '../request-fields.ts'

const emailOfUser = async (supabaseAdmin: SupabaseClient, userId: string) => {
  const { data, error } = await supabaseAdmin.auth.admin.getUserById(userId)
  if (error) throw error
  return data.user.email ?? null
}

export const listMembers: Action = async (body, { caller, supabaseAdmin }) => {
  const gymId = uuidOf(body, 'gym_id')
  await requireGymAdmin(supabaseAdmin, caller.id, gymId)

  const { data, error } = await supabaseAdmin
    .from('members')
    .select('user_id, display_name, role')
    .eq('gym_id', gymId)
    .order('created_at')
  failOnDatabaseError(error)

  const members = await Promise.all((data ?? []).map(async member => ({
    ...member,
    email: await emailOfUser(supabaseAdmin, member.user_id)
  })))
  return { members }
}

import type { SupabaseClient } from '@supabase/supabase-js'
import type { Action } from '../action-context.ts'
import { AdminUsersError, failOnDatabaseError } from '../errors.ts'
import { requireGymAdmin } from '../memberships.ts'
import { emailOf, type MemberRole, roleOf, textOf, uuidOf } from '../request-fields.ts'
import { generateTemporaryPassword } from '../temporary-password.ts'

const UNIQUE_VIOLATION = '23505'

interface NewMembership {
  gym_id: string
  display_name: string
  role: MemberRole
}

const existingUserIdOf = async (supabaseAdmin: SupabaseClient, email: string): Promise<string | null> => {
  const { data, error } = await supabaseAdmin.rpc('user_id_by_email', { email })
  failOnDatabaseError(error)
  return data
}

const addMembership = async (supabaseAdmin: SupabaseClient, membership: NewMembership, userId: string) => {
  const { error } = await supabaseAdmin.from('members').insert({ ...membership, user_id: userId })
  if (error?.code === UNIQUE_VIOLATION) throw new AdminUsersError('already_member', 'the user is already a member of the gym')
  failOnDatabaseError(error)
}

const createAccount = async (supabaseAdmin: SupabaseClient, email: string, password: string) => {
  const { data, error } = await supabaseAdmin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    app_metadata: { must_change_password: true }
  })
  if (error) throw error
  return data.user.id
}

const addExistingAccount = async (supabaseAdmin: SupabaseClient, membership: NewMembership, userId: string) => {
  await addMembership(supabaseAdmin, membership, userId)
  return { user_id: userId, temporary_password: null }
}

const addNewAccount = async (supabaseAdmin: SupabaseClient, membership: NewMembership, email: string) => {
  const temporaryPassword = generateTemporaryPassword()
  const userId = await createAccount(supabaseAdmin, email, temporaryPassword)
  try {
    await addMembership(supabaseAdmin, membership, userId)
  } catch (error) {
    await supabaseAdmin.auth.admin.deleteUser(userId)
    throw error
  }
  return { user_id: userId, temporary_password: temporaryPassword }
}

export const createCoach: Action = async (body, { caller, supabaseAdmin }) => {
  const email = emailOf(body, 'email')
  const membership: NewMembership = {
    gym_id: uuidOf(body, 'gym_id'),
    display_name: textOf(body, 'display_name'),
    role: roleOf(body, 'role')
  }
  await requireGymAdmin(supabaseAdmin, caller.id, membership.gym_id)

  const existingUserId = await existingUserIdOf(supabaseAdmin, email)
  return existingUserId
    ? addExistingAccount(supabaseAdmin, membership, existingUserId)
    : addNewAccount(supabaseAdmin, membership, email)
}

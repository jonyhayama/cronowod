import type { SupabaseClient } from '@supabase/supabase-js'
import { AdminUsersError, failOnDatabaseError } from './errors.ts'
import type { MemberRole } from './request-fields.ts'

export interface Membership {
  gym_id: string
  role: MemberRole
}

export const membershipsOf = async (supabaseAdmin: SupabaseClient, userId: string): Promise<Membership[]> => {
  const { data, error } = await supabaseAdmin.from('members').select('gym_id, role').eq('user_id', userId)
  failOnDatabaseError(error)
  return data ?? []
}

const administers = (memberships: Membership[], gymId: string) =>
  memberships.some(membership => membership.gym_id === gymId && membership.role === 'admin')

export const assertGymMember = (memberships: Membership[], gymId: string) => {
  if (!memberships.some(membership => membership.gym_id === gymId)) {
    throw new AdminUsersError('not_gym_member', 'the user is not a member of the gym')
  }
}

export const assertOnlyInGymsAdministeredBy = (memberships: Membership[], adminMemberships: Membership[]) => {
  if (!memberships.every(membership => administers(adminMemberships, membership.gym_id))) {
    throw new AdminUsersError('other_gym_member', 'the user also belongs to a gym the caller does not administer')
  }
}

export const requireGymAdmin = async (supabaseAdmin: SupabaseClient, callerId: string, gymId: string) => {
  const memberships = await membershipsOf(supabaseAdmin, callerId)
  if (!administers(memberships, gymId)) {
    throw new AdminUsersError('not_gym_admin', 'only admins of the gym can manage its members')
  }
  return memberships
}

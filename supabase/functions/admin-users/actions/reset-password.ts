import type { Action } from '../action-context.ts'
import { assertGymMember, assertOnlyInGymsAdministeredBy, membershipsOf, requireGymAdmin } from '../memberships.ts'
import { uuidOf } from '../request-fields.ts'
import { generateTemporaryPassword } from '../temporary-password.ts'

export const resetPassword: Action = async (body, { caller, supabaseAdmin }) => {
  const gymId = uuidOf(body, 'gym_id')
  const userId = uuidOf(body, 'user_id')
  const callerMemberships = await requireGymAdmin(supabaseAdmin, caller.id, gymId)

  const memberships = await membershipsOf(supabaseAdmin, userId)
  assertGymMember(memberships, gymId)
  assertOnlyInGymsAdministeredBy(memberships, callerMemberships)

  const temporaryPassword = generateTemporaryPassword()
  const { error } = await supabaseAdmin.auth.admin.updateUserById(userId, {
    password: temporaryPassword,
    app_metadata: { must_change_password: true }
  })
  if (error) throw error
  return { temporary_password: temporaryPassword }
}

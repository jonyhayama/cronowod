import type { Action } from '../action-context.ts'
import { AdminUsersError } from '../errors.ts'
import { stringOf } from '../request-fields.ts'

export const MINIMUM_PASSWORD_LENGTH = 8

const AUTH_WEAK_PASSWORD = 'weak_password'

const weakPassword = () =>
  new AdminUsersError('weak_password', `the password must have at least ${MINIMUM_PASSWORD_LENGTH} characters`)

export const setOwnPassword: Action = async (body, { caller, supabaseAdmin }) => {
  const password = stringOf(body, 'password')
  if (password.length < MINIMUM_PASSWORD_LENGTH) throw weakPassword()

  const { error } = await supabaseAdmin.auth.admin.updateUserById(caller.id, {
    password,
    app_metadata: { must_change_password: false }
  })
  if (error?.code === AUTH_WEAK_PASSWORD) throw weakPassword()
  if (error) throw error
  return {}
}

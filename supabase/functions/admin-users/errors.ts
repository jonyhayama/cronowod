const ERROR_STATUSES = {
  invalid_request: 400,
  weak_password: 400,
  anonymous_caller: 403,
  not_gym_admin: 403,
  other_gym_member: 403,
  not_gym_member: 404,
  method_not_allowed: 405,
  already_member: 409,
  CWM01: 409,
  CWM02: 409
} as const

const DATABASE_RULE_CODES = ['CWM01', 'CWM02'] as const

type DatabaseRuleCode = typeof DATABASE_RULE_CODES[number]

export type AdminUsersErrorCode = keyof typeof ERROR_STATUSES

export interface DatabaseError {
  code: string
  message: string
}

export class AdminUsersError extends Error {
  readonly code: AdminUsersErrorCode

  constructor(code: AdminUsersErrorCode, message: string) {
    super(message)
    this.name = 'AdminUsersError'
    this.code = code
  }
}

const isDatabaseRuleCode = (code: string): code is DatabaseRuleCode =>
  (DATABASE_RULE_CODES as readonly string[]).includes(code)

export const failOnDatabaseError = (error: DatabaseError | null) => {
  if (!error) return
  if (isDatabaseRuleCode(error.code)) throw new AdminUsersError(error.code, error.message)
  throw new Error(`database request failed with ${error.code}: ${error.message}`)
}

export const errorResponseOf = (error: unknown) => {
  if (error instanceof AdminUsersError) {
    return Response.json({ code: error.code, message: error.message }, { status: ERROR_STATUSES[error.code] })
  }
  console.error(error)
  return Response.json({ code: 'internal_error', message: 'unexpected error' }, { status: 500 })
}

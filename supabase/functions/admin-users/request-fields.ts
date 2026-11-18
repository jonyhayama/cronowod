import { AdminUsersError } from './errors.ts'

export type RequestBody = Record<string, unknown>

export const MEMBER_ROLES = ['admin', 'coach'] as const

export type MemberRole = typeof MEMBER_ROLES[number]

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const invalidField = (field: string) => new AdminUsersError('invalid_request', `${field} is missing or invalid`)

const isMemberRole = (value: string): value is MemberRole => (MEMBER_ROLES as readonly string[]).includes(value)

export const requestBodyOf = async (request: Request): Promise<RequestBody> => {
  const body: unknown = await request.json().catch(() => null)
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    throw new AdminUsersError('invalid_request', 'the body must be a JSON object')
  }
  return body as RequestBody
}

export const stringOf = (body: RequestBody, field: string) => {
  const value = body[field]
  if (typeof value !== 'string') throw invalidField(field)
  return value
}

export const textOf = (body: RequestBody, field: string) => {
  const value = stringOf(body, field).trim()
  if (value === '') throw invalidField(field)
  return value
}

export const uuidOf = (body: RequestBody, field: string) => {
  const value = textOf(body, field)
  if (!UUID_PATTERN.test(value)) throw invalidField(field)
  return value.toLowerCase()
}

export const emailOf = (body: RequestBody, field: string) => {
  const value = textOf(body, field).toLowerCase()
  if (!EMAIL_PATTERN.test(value)) throw invalidField(field)
  return value
}

export const roleOf = (body: RequestBody, field: string) => {
  const value = textOf(body, field)
  if (!isMemberRole(value)) throw invalidField(field)
  return value
}

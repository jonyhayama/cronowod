import type { SupabaseClient } from '@supabase/supabase-js'
import { AdminUsersError } from './errors.ts'
import type { RequestBody } from './request-fields.ts'

export interface Caller {
  id: string
}

export interface ActionContext {
  caller: Caller
  supabase: SupabaseClient
  supabaseAdmin: SupabaseClient
}

export type Action = (body: RequestBody, context: ActionContext) => Promise<Record<string, unknown>>

export const callerOf = (jwtClaims: Record<string, unknown> | null): Caller => {
  if (jwtClaims?.is_anonymous !== false || typeof jwtClaims.sub !== 'string') {
    throw new AdminUsersError('anonymous_caller', 'only signed-in accounts can call this function')
  }
  return { id: jwtClaims.sub }
}

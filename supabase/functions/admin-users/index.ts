import { withSupabase } from '@supabase/server'
import type { SupabaseClient } from '@supabase/supabase-js'
import { type Action, callerOf } from './action-context.ts'
import { createCoach } from './actions/create-coach.ts'
import { listMembers } from './actions/list-members.ts'
import { removeMember } from './actions/remove-member.ts'
import { resetPassword } from './actions/reset-password.ts'
import { setOwnPassword } from './actions/set-own-password.ts'
import { preflightResponseFor, withCorsHeaders } from './cors.ts'
import { AdminUsersError, errorResponseOf } from './errors.ts'
import { type RequestBody, requestBodyOf } from './request-fields.ts'

interface SignedInContext {
  jwtClaims: Record<string, unknown> | null
  supabase: SupabaseClient
  supabaseAdmin: SupabaseClient
}

const ACTIONS: Record<string, Action> = {
  list_members: listMembers,
  create_coach: createCoach,
  reset_password: resetPassword,
  remove_member: removeMember,
  set_own_password: setOwnPassword
}

const assertPost = (request: Request) => {
  if (request.method !== 'POST') throw new AdminUsersError('method_not_allowed', 'use POST')
}

const actionOf = (body: RequestBody): Action => {
  const name = body.action
  if (typeof name !== 'string' || !Object.hasOwn(ACTIONS, name)) {
    throw new AdminUsersError('invalid_request', 'unknown action')
  }
  return ACTIONS[name]
}

const runAction = async (request: Request, { jwtClaims, supabase, supabaseAdmin }: SignedInContext) => {
  assertPost(request)
  const caller = callerOf(jwtClaims)
  const body = await requestBodyOf(request)
  const action = actionOf(body)
  return Response.json(await action(body, { caller, supabase, supabaseAdmin }))
}

const handleSignedInRequest = withSupabase(
  { auth: 'user', cors: 'disabled', errors: { detailed: false } },
  async (request, context) => {
    try {
      return await runAction(request, context)
    } catch (error) {
      return errorResponseOf(error)
    }
  }
)

export default {
  fetch: async (request: Request) => request.method === 'OPTIONS'
    ? preflightResponseFor(request)
    : withCorsHeaders(request, await handleSignedInRequest(request))
}

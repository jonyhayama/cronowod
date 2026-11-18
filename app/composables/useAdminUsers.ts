import { FunctionsHttpError } from '@supabase/supabase-js'

const ADMIN_USERS_FUNCTION = 'admin-users'

const errorCodeOf = async (error: unknown): Promise<string> => {
  if (!(error instanceof FunctionsHttpError)) return NETWORK_ERROR
  const body = await error.context.json().catch(() => null)
  return typeof body?.code === 'string' ? body.code : UNEXPECTED_ERROR
}

const invokeAdminUsers = async <Result>(supabase: AppSupabaseClient, body: Record<string, unknown>): Promise<Result> => {
  const { data, error } = await supabase.functions.invoke<Result>(ADMIN_USERS_FUNCTION, { body })
  if (error) throw new AppError(await errorCodeOf(error), { cause: error })
  return data as Result
}

export const useAdminUsers = () => {
  const supabase = useSupabase()

  const setOwnPassword = (password: string) =>
    invokeAdminUsers<Record<string, never>>(supabase, { action: 'set_own_password', password })

  return { setOwnPassword }
}

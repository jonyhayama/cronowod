import { execFileSync } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const readLocalStackEnv = () => {
  const output = execFileSync('supabase', ['status', '-o', 'env'], { encoding: 'utf8' })
  return Object.fromEntries(Array.from(output.matchAll(/^(\w+)="(.*)"$/gm), ([, key, value]) => [key, value]))
}

const API_URL = 'http://127.0.0.1:54321'
const PUBLISHABLE_KEY = 'sb_publishable_ACJWlzQHlZjBrEguHvfOxg_3BJgxAaH'
const SECRET_KEY = readLocalStackEnv().SECRET_KEY
const ADMIN_USERS_URL = `${API_URL}/functions/v1/admin-users`
const TEST_EMAIL_DOMAIN = 'admin-users.test'

export const CAPTCHA_TOKEN = 'XXXX.DUMMY.TOKEN.XXXX'

export type MemberRole = 'admin' | 'coach'

export interface Account {
  id: string
  email: string
  password: string
}

export interface FunctionResponse {
  status: number
  body: Record<string, unknown>
}

const clientOptions = { auth: { persistSession: false, autoRefreshToken: false } }

export const serviceClient = (): SupabaseClient => createClient(API_URL, SECRET_KEY, clientOptions)

export const publicClient = (): SupabaseClient => createClient(API_URL, PUBLISHABLE_KEY, clientOptions)

export const uniqueEmail = (label: string) => `${label}-${randomUUID()}@${TEST_EMAIL_DOMAIN}`

export const createAccount = async (service: SupabaseClient, label: string): Promise<Account> => {
  const email = uniqueEmail(label)
  const password = `${label}-password-${randomUUID()}`
  const { data, error } = await service.auth.admin.createUser({ email, password, email_confirm: true })
  if (error) throw error
  return { id: data.user.id, email, password }
}

export const createGym = async (service: SupabaseClient, name: string): Promise<string> => {
  const { data, error } = await service.from('gyms').insert({ name }).select('id').single()
  if (error) throw error
  return data.id
}

export const addMember = async (service: SupabaseClient, gymId: string, account: Account, role: MemberRole, displayName: string) => {
  const { error } = await service.from('members').insert({ gym_id: gymId, user_id: account.id, role, display_name: displayName })
  if (error) throw error
}

export const signIn = async (email: string, password: string) => {
  const client = publicClient()
  const { data, error } = await client.auth.signInWithPassword({ email, password, options: { captchaToken: CAPTCHA_TOKEN } })
  return { client, session: data.session, error }
}

export const accessTokenOf = async (account: Account) => {
  const { session, error } = await signIn(account.email, account.password)
  if (error || !session) throw error ?? new Error(`${account.email} could not sign in`)
  return session.access_token
}

export const signInAnonymously = async () => {
  const client = publicClient()
  const { data, error } = await client.auth.signInAnonymously({ options: { captchaToken: CAPTCHA_TOKEN } })
  return { client, session: data.session, error }
}

export const anonymousSessionOf = async () => {
  const { session, error } = await signInAnonymously()
  if (error || !session) throw error ?? new Error('could not sign in anonymously')
  return session
}

export const deleteUsers = (service: SupabaseClient, userIds: string[]) =>
  Promise.all(userIds.map(userId => service.auth.admin.deleteUser(userId)))

export const callAdminUsers = async (accessToken: string | null, body: unknown): Promise<FunctionResponse> => {
  const response = await fetch(ADMIN_USERS_URL, {
    method: 'POST',
    headers: {
      'apikey': PUBLISHABLE_KEY,
      'content-type': 'application/json',
      ...(accessToken ? { authorization: `Bearer ${accessToken}` } : {})
    },
    body: typeof body === 'string' ? body : JSON.stringify(body)
  })
  return { status: response.status, body: await response.json() }
}

export const failureOf = ({ status, body }: FunctionResponse) => ({ status, code: body.code })

export const deleteTestAccounts = async (service: SupabaseClient) => {
  const { data, error } = await service.auth.admin.listUsers({ perPage: 1000 })
  if (error) throw error
  const testUsers = data.users.filter(user => user.email?.endsWith(`@${TEST_EMAIL_DOMAIN}`))
  await deleteUsers(service, testUsers.map(user => user.id))
}

export const deleteTestData = async (service: SupabaseClient, gymIds: string[]) => {
  await service.from('gyms').delete().in('id', gymIds)
  await deleteTestAccounts(service)
}

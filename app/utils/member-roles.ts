import type { Enums } from '#shared/types/database'

export type MemberRole = Enums<'member_role'>

export const MEMBER_ROLE_OPTIONS: { value: MemberRole, label: string }[] = [
  { value: 'admin', label: 'Admin' },
  { value: 'coach', label: 'Coach' }
]

import type { PageAccess } from '~/types/page-meta'

const REMOVED_FROM_GYM_MESSAGE = 'Você não faz mais parte de nenhuma academia.'

const accessOf = (path: string, declared: PageAccess | undefined): PageAccess =>
  path.startsWith(ADMIN_PATH_PREFIX) ? 'admin' : declared ?? 'member'

export default defineNuxtRouteMiddleware(async (to) => {
  const access = accessOf(to.path, to.meta.access)
  if (access === 'public') return

  const { user, mustChangePassword, signOut } = useAuth()
  if (access === 'guest') return user.value ? navigateTo(signedInRouteOf(mustChangePassword.value, to.query[REDIRECT_QUERY])) : undefined
  if (!user.value) return navigateTo(loginRouteFor(to.fullPath))
  if (mustChangePassword.value && to.path !== PASSWORD_PATH) return navigateTo(signedInRouteOf(true, to.fullPath))
  if (access === 'account') return

  const membership = await useMembership().refresh(user.value.id)
  if (!membership) {
    await signOut()
    useToast().add({ title: REMOVED_FROM_GYM_MESSAGE, color: 'warning' })
    return navigateTo(LOGIN_PATH)
  }
  if (access === 'admin' && membership.role !== 'admin') return navigateTo(HOME_PATH)
})

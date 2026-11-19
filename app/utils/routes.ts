export const LOGIN_PATH = '/'
export const TV_PATH = '/tv'
export const PASSWORD_PATH = '/password'
export const HOME_PATH = '/screens'
export const PAIR_PATH = '/screens/pair'
export const WORKOUTS_PATH = '/workouts'
export const NEW_WORKOUT_PATH = '/workouts/new'
export const ADMIN_PATH_PREFIX = '/admin/'
export const COACHES_PATH = '/admin/coaches'
export const REDIRECT_QUERY = 'redirect'

const INTERNAL_ORIGIN = 'http://cronowod.internal'

export const internalPathOf = (value: unknown) => {
  if (typeof value !== 'string' || !value.startsWith('/')) return null
  const url = new URL(value, INTERNAL_ORIGIN)
  return url.origin === INTERNAL_ORIGIN ? `${url.pathname}${url.search}${url.hash}` : null
}

const withRedirect = (path: string, redirect: string | null) => redirect ? { path, query: { [REDIRECT_QUERY]: redirect } } : path

export const loginRouteFor = (requestedPath: string) => withRedirect(LOGIN_PATH, internalPathOf(requestedPath))

export const signedInRouteOf = (mustChangePassword: boolean, redirect: unknown) => {
  const requestedPath = internalPathOf(redirect)
  return mustChangePassword ? withRedirect(PASSWORD_PATH, requestedPath) : requestedPath ?? HOME_PATH
}

export const workoutPathOf = (workoutId: string) => `${WORKOUTS_PATH}/${workoutId}`

export const screenPathOf = (screenId: string) => `${HOME_PATH}/${screenId}`

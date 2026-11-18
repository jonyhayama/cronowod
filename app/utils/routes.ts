export const LOGIN_PATH = '/'
export const PASSWORD_PATH = '/password'
export const HOME_PATH = '/screens'
export const PAIR_PATH = '/screens/pair'
export const ADMIN_PATH_PREFIX = '/admin/'
export const COACHES_PATH = '/admin/coaches'

export const signedInPathOf = (mustChangePassword: boolean) => mustChangePassword ? PASSWORD_PATH : HOME_PATH

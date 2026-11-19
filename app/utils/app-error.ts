export const NETWORK_ERROR = 'network_error'
export const NOT_ALLOWED = '42501'
export const SCREEN_CHANGED = 'screen_changed'
export const INVALID_SCREEN_STATE = 'invalid_screen_state'
export const UNEXPECTED_ERROR = 'unexpected_error'

export class AppError extends Error {
  readonly code: string

  constructor(code: string, options?: ErrorOptions) {
    super(`request failed with ${code}`, options)
    this.name = 'AppError'
    this.code = code
  }
}

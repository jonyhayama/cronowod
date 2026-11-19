import { AppError, INVALID_SCREEN_STATE, NETWORK_ERROR, NOT_ALLOWED, SCREEN_CHANGED } from './app-error.ts'
import { MINIMUM_PASSWORD_LENGTH } from './passwords.ts'

const SESSION_EXPIRED_MESSAGE = 'Sua sessão expirou. Entre de novo.'
const TIMER_OUT_OF_RANGE_MESSAGE = 'Confira o timer: algum valor está fora do permitido.'

const ERROR_MESSAGES: Record<string, string> = {
  invalid_credentials: 'E-mail ou senha incorretos.',
  over_request_rate_limit: 'Muitas tentativas. Espere um pouco e tente de novo.',
  captcha_failed: 'Não conseguimos confirmar que você não é um robô. Tente de novo.',
  weak_password: `A senha precisa ter pelo menos ${MINIMUM_PASSWORD_LENGTH} caracteres.`,
  invalid_request: 'Confira os dados e tente de novo.',
  already_member: 'Essa pessoa já faz parte da academia.',
  not_gym_admin: 'Só admins da academia podem fazer isso.',
  not_gym_member: 'Essa pessoa não faz parte da academia.',
  other_gym_member: 'Essa pessoa também está em outra academia. Só quem é admin de todas elas pode redefinir a senha.',
  anonymous_caller: 'Entre com sua conta para continuar.',
  CWM01: 'Você não pode remover a si mesmo nem deixar de ser admin.',
  CWM02: 'A academia precisa ter pelo menos um admin.',
  CWP01: 'Código não encontrado. Confira o código que aparece na TV.',
  CWP02: 'Esse código já foi usado. Confira o código que aparece na TV agora.',
  CWP03: 'Esse código expirou. Use o código que aparece na TV agora.',
  CWP04: 'Essa TV já está pareada. Um admin precisa desparear antes.',
  23514: TIMER_OUT_OF_RANGE_MESSAGE,
  [INVALID_SCREEN_STATE]: TIMER_OUT_OF_RANGE_MESSAGE,
  [SCREEN_CHANGED]: 'Outro coach alterou esta tela. Confira e tente de novo.',
  [NOT_ALLOWED]: 'Você não tem permissão para isso.',
  [NETWORK_ERROR]: 'Sem conexão com o servidor. Tente de novo.',
  MISSING_CREDENTIALS: SESSION_EXPIRED_MESSAGE,
  UNUSABLE_CREDENTIAL: SESSION_EXPIRED_MESSAGE,
  INVALID_JWT: SESSION_EXPIRED_MESSAGE,
  session_not_found: SESSION_EXPIRED_MESSAGE,
  refresh_token_not_found: SESSION_EXPIRED_MESSAGE
}

const UNEXPECTED_ERROR_MESSAGE = 'Algo deu errado. Tente de novo.'

export const errorMessageOf = (error: unknown) =>
  (error instanceof AppError && ERROR_MESSAGES[error.code]) || UNEXPECTED_ERROR_MESSAGE

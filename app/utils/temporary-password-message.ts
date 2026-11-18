const WHATSAPP_SHARE_URL = 'https://wa.me/'

export interface IssuedPassword {
  email: string
  temporaryPassword: string
}

export const temporaryPasswordMessageOf = (appUrl: string, { email, temporaryPassword }: IssuedPassword) => [
  'Seu acesso ao CronoWOD',
  appUrl,
  `E-mail: ${email}`,
  `Senha temporária: ${temporaryPassword}`,
  'Troque no primeiro acesso.'
].join('\n')

export const whatsAppShareUrlOf = (message: string) => `${WHATSAPP_SHARE_URL}?text=${encodeURIComponent(message)}`

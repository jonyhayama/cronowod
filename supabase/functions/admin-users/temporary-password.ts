const TEMPORARY_PASSWORD_ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789'
const TEMPORARY_PASSWORD_GROUPS = 4
const TEMPORARY_PASSWORD_GROUP_LENGTH = 4
const BYTE_VALUES = 256
const UNBIASED_BYTE_LIMIT = BYTE_VALUES - (BYTE_VALUES % TEMPORARY_PASSWORD_ALPHABET.length)

const randomCharacters = (count: number): string => {
  const characters: string[] = []
  while (characters.length < count) {
    const unbiasedBytes = crypto.getRandomValues(new Uint8Array(count)).filter(byte => byte < UNBIASED_BYTE_LIMIT)
    for (const byte of unbiasedBytes) characters.push(TEMPORARY_PASSWORD_ALPHABET.charAt(byte % TEMPORARY_PASSWORD_ALPHABET.length))
  }
  return characters.slice(0, count).join('')
}

export const generateTemporaryPassword = () =>
  Array.from({ length: TEMPORARY_PASSWORD_GROUPS }, () => randomCharacters(TEMPORARY_PASSWORD_GROUP_LENGTH)).join('-')

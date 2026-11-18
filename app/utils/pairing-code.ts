const PAIRING_CODE_GROUP_PATTERN = /.{1,4}/g
const PAIRING_CODE_SEPARATORS = /[\s-]/g

export const formatPairingCode = (code: string) => code.match(PAIRING_CODE_GROUP_PATTERN)?.join(' ') ?? code

export const normalizePairingCode = (input: string) => input.replace(PAIRING_CODE_SEPARATORS, '').toUpperCase()

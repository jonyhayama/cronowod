export const AUTOMATIC_FONT_SIZE_LABEL = 'Automático'

const FONT_SIZE_FORMAT = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })

export const fontSizeLabelOf = (shownSize: number) => FONT_SIZE_FORMAT.format(shownSize)

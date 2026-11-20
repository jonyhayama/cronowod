export const AUTOMATIC_FONT_SIZE_LABEL = 'Automático'
const MANUAL_FONT_SIZE_LABEL = 'Manual'

const FONT_SIZE_FORMAT = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })

export const fontSizeLabelOf = (chosenSize: number | null, shownSize: number) =>
  `${chosenSize === null ? AUTOMATIC_FONT_SIZE_LABEL : MANUAL_FONT_SIZE_LABEL} · ${FONT_SIZE_FORMAT.format(shownSize)}`

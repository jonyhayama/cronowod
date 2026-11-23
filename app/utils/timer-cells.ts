const DIGIT_CELL_EM = 0.5
const SEPARATOR_CELL_EM = 0.25

export interface TimerCell {
  character: string
  widthEm: number
}

export const timerCellsOf = (text: string): TimerCell[] =>
  [...text].map(character => ({
    character,
    widthEm: /\d/.test(character) ? DIGIT_CELL_EM : SEPARATOR_CELL_EM
  }))

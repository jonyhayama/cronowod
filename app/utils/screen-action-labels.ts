import type { ScreenAction } from './screen-state.ts'

interface Confirmation {
  title: string
  description: string
  confirmLabel: string
}

export const SCREEN_ACTION_LABELS: Record<ScreenAction, string> = {
  start: 'Iniciar',
  pause: 'Pausar',
  resume: 'Retomar',
  zero: 'Zerar',
  clear: 'Trocar treino'
}

export const SCREEN_ACTION_CONFIRMATIONS: Partial<Record<ScreenAction, Confirmation>> = {
  zero: {
    title: 'Zerar o timer?',
    description: 'O timer volta ao início e a TV fica aguardando você iniciar de novo.',
    confirmLabel: 'Zerar'
  },
  clear: {
    title: 'Trocar o treino?',
    description: 'O timer para e a TV volta a aguardar até você carregar outro treino.',
    confirmLabel: 'Trocar treino'
  }
}

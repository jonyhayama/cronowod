declare global {
  interface TurnstileRenderOptions {
    'sitekey': string
    'callback': (token: string) => void
    'expired-callback': () => void
    'error-callback': (errorCode: string) => boolean
    'appearance': 'always' | 'execute' | 'interaction-only'
    'theme': 'auto' | 'light' | 'dark'
    'language': string
  }

  interface Turnstile {
    render: (container: HTMLElement, options: TurnstileRenderOptions) => string | null | undefined
    reset: (widgetId: string) => void
    remove: (widgetId: string) => void
  }

  interface Window {
    turnstile?: Turnstile
  }
}

export {}

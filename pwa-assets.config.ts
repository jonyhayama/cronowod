import { defineConfig, minimal2023Preset } from '@vite-pwa/assets-generator/config'

const BACKGROUND_COLOR = '#0f172b'
const ICON_PADDING = 0.15
const MASKABLE_ICON_PADDING = 0.3

const onBackground = { background: BACKGROUND_COLOR }

export default defineConfig({
  headLinkOptions: { preset: '2023' },
  preset: {
    ...minimal2023Preset,
    transparent: { ...minimal2023Preset.transparent, padding: ICON_PADDING, resizeOptions: onBackground },
    maskable: { ...minimal2023Preset.maskable, padding: MASKABLE_ICON_PADDING, resizeOptions: onBackground },
    apple: { ...minimal2023Preset.apple, padding: ICON_PADDING, resizeOptions: onBackground }
  },
  images: ['public/icon.svg']
})

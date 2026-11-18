<script setup lang="ts">
import { useScriptTag } from '@vueuse/core'

const TURNSTILE_SCRIPT_URL = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
const TURNSTILE_LANGUAGE = 'pt-br'

const token = defineModel<string | null>({ required: true })

const container = useTemplateRef<HTMLElement>('container')
const { turnstileSiteKey } = useRuntimeConfig().public
const { load } = useScriptTag(TURNSTILE_SCRIPT_URL, undefined, { manual: true })

const failed = ref(false)

let widgetId: string | null | undefined

const pass = (issued: string) => {
  token.value = issued
  failed.value = false
}

const expire = () => {
  token.value = null
}

const fail = () => {
  token.value = null
  failed.value = true
  return true
}

const render = (turnstile: Turnstile, element: HTMLElement) => turnstile.render(element, {
  'sitekey': turnstileSiteKey,
  'callback': pass,
  'expired-callback': expire,
  'error-callback': fail,
  'appearance': 'interaction-only',
  'theme': 'auto',
  'language': TURNSTILE_LANGUAGE
})

const reset = () => {
  token.value = null
  if (widgetId) window.turnstile?.reset(widgetId)
}

onMounted(async () => {
  await load().catch(fail)
  if (window.turnstile && container.value) widgetId = render(window.turnstile, container.value)
})

onBeforeUnmount(() => {
  if (widgetId) window.turnstile?.remove(widgetId)
})

defineExpose({ reset })
</script>

<template>
  <div class="flex flex-col items-center gap-2">
    <div ref="container" />
    <p
      v-if="failed"
      class="text-center text-sm text-error"
    >
      Não conseguimos confirmar que você não é um robô. Recarregue a página e tente de novo.
    </p>
  </div>
</template>

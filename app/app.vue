<script setup lang="ts">
import { pt_br } from '@nuxt/ui/locale'

useHead({
  title: 'CronoWOD',
  meta: [
    { name: 'viewport', content: 'width=device-width, initial-scale=1' }
  ],
  htmlAttrs: {
    lang: 'pt-BR'
  }
})
</script>

<template>
  <NuxtPwaManifest />
  <UApp :locale="pt_br">
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </UApp>
</template>

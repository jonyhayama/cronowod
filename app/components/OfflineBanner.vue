<script setup lang="ts">
import { useOnline } from '@vueuse/core'

const online = useOnline()
</script>

<template>
  <div
    v-if="!online"
    role="status"
    class="flex items-center justify-center gap-2 bg-warning px-4 py-2 text-sm font-medium text-inverted"
  >
    <UIcon
      name="i-lucide-wifi-off"
      class="size-4 shrink-0"
    />
    Sem conexão. Os controles voltam quando a internet voltar.
  </div>
</template>

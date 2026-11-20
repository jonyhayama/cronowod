<script setup lang="ts">
const emit = defineEmits<{
  start: []
}>()

const button = useTemplateRef<HTMLButtonElement>('button')

onMounted(() => button.value?.focus())
</script>

<template>
  <button
    ref="button"
    type="button"
    class="fixed inset-0 z-40 flex flex-col items-center justify-center gap-[calc(3*var(--tv-h))] bg-black text-white outline-none"
    @click="emit('start')"
  >
    <span class="text-[length:calc(12*var(--tv-h))] font-bold leading-none">Toque para começar</span>
    <span class="text-[length:calc(4*var(--tv-h))] text-neutral-400">ou aperte OK no controle remoto</span>
  </button>
</template>

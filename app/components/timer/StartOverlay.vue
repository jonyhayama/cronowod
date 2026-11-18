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
    class="fixed inset-0 z-40 flex flex-col items-center justify-center gap-[3vh] bg-black text-white outline-none"
    @click="emit('start')"
  >
    <span class="text-[12vh] font-bold leading-none">Toque para começar</span>
    <span class="text-[4vh] text-neutral-400">ou aperte OK no controle remoto</span>
  </button>
</template>

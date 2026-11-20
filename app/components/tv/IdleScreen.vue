<script setup lang="ts">
defineProps<{
  name: string
}>()
</script>

<template>
  <section class="flex flex-1 flex-col items-center justify-center gap-[calc(4*var(--tv-h))] px-[calc(6*var(--tv-w))] text-center">
    <p class="text-[length:calc(14*var(--tv-h))] font-bold leading-none">
      {{ name }}
    </p>
    <p class="text-[length:calc(8*var(--tv-h))] font-semibold uppercase tracking-widest text-neutral-400">
      Aguardando
    </p>
  </section>
</template>

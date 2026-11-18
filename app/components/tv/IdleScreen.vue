<script setup lang="ts">
defineProps<{
  name: string
}>()
</script>

<template>
  <section class="flex flex-1 flex-col items-center justify-center gap-[4vh] px-[6vw] text-center">
    <p class="text-[14vh] font-bold leading-none">
      {{ name }}
    </p>
    <p class="text-[8vh] font-semibold uppercase tracking-widest text-neutral-400">
      Aguardando
    </p>
  </section>
</template>

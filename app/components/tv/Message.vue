<script setup lang="ts">
defineProps<{
  title: string
  description?: string
}>()
</script>

<template>
  <section class="flex flex-1 flex-col items-center justify-center gap-[4vh] px-[6vw] text-center">
    <p class="text-[8vh] font-bold leading-tight">
      {{ title }}
    </p>
    <p
      v-if="description"
      class="max-w-[70vw] text-[4vh] text-neutral-400"
    >
      {{ description }}
    </p>
    <slot />
  </section>
</template>

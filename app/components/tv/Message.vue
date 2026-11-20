<script setup lang="ts">
defineProps<{
  title: string
  description?: string
}>()
</script>

<template>
  <section class="flex flex-1 flex-col items-center justify-center gap-[calc(4*var(--tv-h))] px-[calc(6*var(--tv-w))] text-center">
    <p class="text-[length:calc(8*var(--tv-h))] font-bold leading-tight">
      {{ title }}
    </p>
    <p
      v-if="description"
      class="max-w-[calc(70*var(--tv-w))] text-[length:calc(4*var(--tv-h))] text-neutral-400"
    >
      {{ description }}
    </p>
    <slot />
  </section>
</template>

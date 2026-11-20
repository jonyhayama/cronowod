<script setup lang="ts">
defineProps<{
  workout: ScreenWorkout
}>()

const DEFAULT_FONT_SIZE = 5
const FONT_SIZE_STEP = 0.5
const MIN_FONT_SIZE = 2
const MAX_FONT_SIZE = 12

const fontSize = ref(DEFAULT_FONT_SIZE)

const clampFontSize = (size: number) => Math.min(MAX_FONT_SIZE, Math.max(MIN_FONT_SIZE, size))

const resizeBy = (step: number) => {
  fontSize.value = clampFontSize(fontSize.value + step)
}
</script>

<template>
  <section class="relative flex w-2/5 shrink-0 flex-col border-r border-neutral-800 bg-neutral-950">
    <div class="absolute right-[calc(2*var(--tv-h))] top-[calc(2*var(--tv-h))] flex gap-(--tv-h) opacity-50 focus-within:opacity-100 hover:opacity-100">
      <UButton
        label="A−"
        aria-label="Diminuir texto"
        color="neutral"
        variant="subtle"
        size="xl"
        @click="resizeBy(-FONT_SIZE_STEP)"
      />
      <UButton
        label="A+"
        aria-label="Aumentar texto"
        color="neutral"
        variant="subtle"
        size="xl"
        @click="resizeBy(FONT_SIZE_STEP)"
      />
    </div>
    <div
      class="overflow-auto px-[calc(4*var(--tv-h))] pb-[calc(4*var(--tv-h))] pt-[calc(10*var(--tv-h))] leading-tight text-white"
      :style="{ fontSize: `calc(${fontSize} * var(--tv-h))` }"
    >
      <h2 class="mb-[0.6em] text-[1.25em] font-bold">
        {{ workout.title }}
      </h2>
      <p
        v-if="workout.description"
        class="whitespace-pre-wrap font-semibold"
      >
        {{ workout.description }}
      </p>
    </div>
  </section>
</template>

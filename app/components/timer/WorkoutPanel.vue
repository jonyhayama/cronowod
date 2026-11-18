<script setup lang="ts">
defineProps<{
  text: string
}>()

const DEFAULT_FONT_SIZE_VH = 5
const FONT_SIZE_STEP_VH = 0.5
const MIN_FONT_SIZE_VH = 2
const MAX_FONT_SIZE_VH = 12

const fontSizeVh = ref(DEFAULT_FONT_SIZE_VH)

const clampFontSize = (sizeVh: number) => Math.min(MAX_FONT_SIZE_VH, Math.max(MIN_FONT_SIZE_VH, sizeVh))

const resizeBy = (stepVh: number) => {
  fontSizeVh.value = clampFontSize(fontSizeVh.value + stepVh)
}
</script>

<template>
  <section class="relative flex w-2/5 shrink-0 flex-col border-r border-neutral-800 bg-neutral-950">
    <div class="absolute right-[2vh] top-[2vh] flex gap-[1vh] opacity-50 focus-within:opacity-100 hover:opacity-100">
      <UButton
        label="A−"
        aria-label="Diminuir texto"
        color="neutral"
        variant="subtle"
        size="xl"
        @click="resizeBy(-FONT_SIZE_STEP_VH)"
      />
      <UButton
        label="A+"
        aria-label="Aumentar texto"
        color="neutral"
        variant="subtle"
        size="xl"
        @click="resizeBy(FONT_SIZE_STEP_VH)"
      />
    </div>
    <p
      class="overflow-auto whitespace-pre-wrap px-[4vh] pb-[4vh] pt-[10vh] font-semibold leading-tight text-white"
      :style="{ fontSize: `${fontSizeVh}vh` }"
    >
      {{ text }}
    </p>
  </section>
</template>

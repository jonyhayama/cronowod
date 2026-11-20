<script setup lang="ts">
const props = defineProps<{
  workout: ScreenWorkout
  fontSize: number | null
}>()

const emit = defineEmits<{
  fit: [fit: FontSizeFit]
}>()

const box = useTemplateRef<HTMLElement>('box')
const fit = useFittedFontSize(box, () => `${props.workout.title}\n${props.workout.description}`, () => props.fontSize)

watch(fit, current => emit('fit', current), { immediate: true })
</script>

<template>
  <section class="relative flex w-2/5 shrink-0 flex-col border-r border-neutral-800 bg-neutral-950">
    <div
      v-if="$slots.default"
      class="absolute right-[calc(2*var(--tv-h))] top-[calc(2*var(--tv-h))] flex gap-(--tv-h) opacity-50 focus-within:opacity-100 hover:opacity-100"
    >
      <slot />
    </div>
    <div
      ref="box"
      class="min-h-0 flex-1 overflow-auto px-[calc(4*var(--tv-h))] pb-[calc(4*var(--tv-h))] pt-[calc(10*var(--tv-h))] leading-tight text-white"
      :style="{ fontSize: fontSizeCssOf(fit.size) }"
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

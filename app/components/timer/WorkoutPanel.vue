<script setup lang="ts">
const props = defineProps<{
  workout: ScreenWorkout
  fontSize: number | null
}>()

const emit = defineEmits<{
  fit: [fit: FontSizeFit]
}>()

const box = useTemplateRef<HTMLElement>('box')
const showTitle = computed(() => showsTitle(props.workout))
const lineHeight = computed(() => lineHeightOf(props.workout))
const lines = computed(() => descriptionLinesOf(props.workout.description))
const fit = useFittedFontSize(
  box,
  () => [props.workout.title, props.workout.description, showTitle.value, lineHeight.value],
  () => props.fontSize
)

watch(fit, current => emit('fit', current), { immediate: true })
</script>

<template>
  <section
    class="relative flex shrink-0 flex-col border-r border-neutral-800 bg-neutral-950"
    :style="{ width: `${panelWidthOf(workout)}%` }"
  >
    <div
      v-if="$slots.default"
      class="absolute right-[calc(2*var(--tv-h))] top-[calc(2*var(--tv-h))] flex gap-(--tv-h) opacity-50 focus-within:opacity-100 hover:opacity-100"
    >
      <slot />
    </div>
    <div
      ref="box"
      class="min-h-0 flex-1 overflow-auto px-[calc(4*var(--tv-h))] pb-[calc(4*var(--tv-h))] pt-[calc(10*var(--tv-h))] text-white"
      :style="{ fontSize: fontSizeCssOf(fit.size), lineHeight }"
    >
      <h2
        v-if="showTitle"
        class="mb-[0.6em] text-[1.25em] font-bold"
      >
        {{ workout.title }}
      </h2>
      <div
        v-if="lines.length"
        class="font-semibold"
      >
        <template
          v-for="(line, index) in lines"
          :key="index"
        >
          <div
            v-if="line.kind === 'gap'"
            class="h-[0.5em]"
          />
          <p
            v-else
            class="whitespace-pre-wrap rounded-[0.12em] px-[0.25em]"
            :class="line.banded && 'bg-white/10'"
          >
            {{ line.text }}
          </p>
        </template>
      </div>
    </div>
  </section>
</template>

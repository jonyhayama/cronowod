<script setup lang="ts">
const props = defineProps<{
  workout: ScreenWorkout
  timer: TimerConfig | null
}>()

const fontSize = defineModel<number | null>('fontSize', { required: true })

const fit = shallowRef<FontSizeFit | null>(null)

const display = computed(() => props.timer && timerDisplayOf(props.timer, resetTimer(), 0))
const label = computed(() => fit.value && fontSizeLabelOf(fontSize.value, fit.value.size))
const atSmallest = computed(() => !fit.value || fit.value.size <= WORKOUT_FONT_SIZE_RANGE.min)
const atLargest = computed(() => !fit.value || fit.value.size >= WORKOUT_FONT_SIZE_RANGE.max)

const resizeBy = (steps: number) => {
  if (fit.value) fontSize.value = steppedSize(WORKOUT_FONT_SIZE_RANGE, fit.value.size, steps)
}
</script>

<template>
  <section class="flex flex-col gap-2">
    <h2 class="text-sm font-medium">
      Como fica na TV
    </h2>
    <div class="overflow-hidden rounded-lg border border-default">
      <TimerStage class="aspect-video w-full">
        <TimerWorkoutPanel
          :workout="workout"
          :font-size="fontSize"
          @fit="current => fit = current"
        />
        <TimerScreen
          v-if="timer && display"
          :timer="timer"
          :display="display"
          beside-workout
        />
        <section
          v-else
          class="flex flex-1 items-center justify-center px-[calc(3*var(--tv-w))] text-center text-[length:calc(6*var(--tv-h))] font-semibold text-neutral-500"
        >
          Complete o timer
        </section>
      </TimerStage>
    </div>
    <div class="flex flex-wrap items-center gap-2">
      <UFieldGroup>
        <UButton
          label="A−"
          aria-label="Diminuir texto"
          color="neutral"
          variant="outline"
          :disabled="atSmallest"
          @click="resizeBy(-1)"
        />
        <UButton
          label="A+"
          aria-label="Aumentar texto"
          color="neutral"
          variant="outline"
          :disabled="atLargest"
          @click="resizeBy(1)"
        />
      </UFieldGroup>
      <UButton
        :label="AUTOMATIC_FONT_SIZE_LABEL"
        color="neutral"
        :variant="fontSize === null ? 'solid' : 'outline'"
        :aria-pressed="fontSize === null"
        @click="fontSize = null"
      />
      <span
        class="ml-auto text-sm tabular-nums text-muted"
        aria-live="polite"
      >
        {{ label }}
      </span>
    </div>
    <UAlert
      v-if="fit?.overflows"
      title="O texto não cabe na TV neste tamanho"
      icon="i-lucide-triangle-alert"
      color="warning"
      variant="subtle"
    />
  </section>
</template>

<script setup lang="ts">
import { onKeyStroke, useFullscreen, useScrollLock } from '@vueuse/core'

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

const frame = useTemplateRef<HTMLElement>('frame')
const { isFullscreen, enter: enterFullscreen, exit: exitFullscreen } = useFullscreen(frame)
const fullScreen = ref(false)
const pageScrollLocked = useScrollLock(document.body)

const openFullScreen = async () => {
  fullScreen.value = true
  await nextTick()
  await enterFullscreen().catch(() => undefined)
}

const closeFullScreen = () => {
  fullScreen.value = false
  exitFullscreen()
}

watch(fullScreen, (open) => {
  pageScrollLocked.value = open
})

watch(isFullscreen, (current, previous) => {
  if (previous && !current) fullScreen.value = false
})

onKeyStroke('Escape', () => {
  if (fullScreen.value) closeFullScreen()
})
</script>

<template>
  <section class="flex flex-col gap-2">
    <div class="flex items-center justify-between gap-2">
      <h2 class="text-sm font-medium">
        Como fica na TV
      </h2>
      <UButton
        label="Ver em tela cheia"
        icon="i-lucide-maximize"
        color="neutral"
        variant="ghost"
        size="sm"
        @click="openFullScreen"
      />
    </div>
    <div
      ref="frame"
      :class="fullScreen ? 'fixed inset-0 z-50 flex items-center justify-center bg-black [container-type:size]' : 'overflow-hidden rounded-lg border border-default'"
    >
      <TimerStage :class="fullScreen ? 'aspect-video w-[min(100cqw,calc(100cqh*16/9))]' : 'aspect-video w-full'">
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
      <UButton
        v-if="fullScreen"
        icon="i-lucide-x"
        aria-label="Sair da tela cheia"
        color="neutral"
        variant="subtle"
        class="absolute right-3 top-3"
        @click="closeFullScreen"
      />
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

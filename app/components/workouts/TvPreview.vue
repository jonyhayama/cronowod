<script setup lang="ts">
import { onKeyStroke, useFullscreen, useScrollLock } from '@vueuse/core'

const props = defineProps<{
  workout: ScreenWorkout
  timer: TimerConfig | null
}>()

const fontSize = defineModel<number | null>('fontSize', { required: true })
const showTitle = defineModel<boolean>('showTitle', { required: true })
const lineHeight = defineModel<number | null>('lineHeight', { required: true })
const panelWidth = defineModel<number | null>('panelWidth', { required: true })

const shownWorkout = computed(() => ({
  ...props.workout,
  showTitle: showTitle.value,
  lineHeight: lineHeight.value,
  panelWidth: panelWidth.value
}))
const titleSwitchId = useId()

const fit = shallowRef<FontSizeFit | null>(null)

const PREVIEW_LEAD_IN_MS = 3 * MS_PER_SECOND

const previewState = ref<TimerState>(resetTimer())
const { display } = useTimerDisplay(() => props.timer, previewState, 0, TV_TIMER_TICK_MS)
const { unlock, beep } = useBeeper()
const running = computed(() => previewState.value.status === 'running')

const togglePreview = () => {
  if (running.value) {
    previewState.value = resetTimer()
    return
  }
  unlock()
  previewState.value = startTimer(Date.now(), PREVIEW_LEAD_IN_MS)
}

watch(() => JSON.stringify(props.timer), () => {
  previewState.value = resetTimer()
})

watch(display, (current, previous) => {
  const cue = current && previous && timerCueOf(previous, current)
  if (cue) beep(cue)
})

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
          :workout="shownWorkout"
          :font-size="fontSize"
          @fit="current => fit = current"
        />
        <TimerScreen
          v-if="timer && display"
          :timer="timer"
          :display="display"
          :panel-width="panelWidthOf(shownWorkout)"
        />
        <section
          v-else
          class="flex flex-1 items-center justify-center px-[calc(3*var(--tv-w))] text-center text-[length:calc(6*var(--tv-h))] font-semibold text-neutral-500"
        >
          Complete o timer
        </section>
      </TimerStage>
      <div
        v-if="fullScreen"
        class="absolute right-3 top-3 flex items-center gap-2"
      >
        <WorkoutsPreviewToggle
          :running="running"
          :disabled="!timer"
          @toggle="togglePreview"
        />
        <UButton
          icon="i-lucide-x"
          aria-label="Sair da tela cheia"
          color="neutral"
          variant="subtle"
          @click="closeFullScreen"
        />
      </div>
    </div>
    <div class="flex flex-wrap items-center gap-2">
      <WorkoutsPreviewToggle
        :running="running"
        :disabled="!timer"
        @toggle="togglePreview"
      />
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
    <div class="flex flex-wrap items-start gap-x-6 gap-y-3">
      <div class="flex flex-col gap-1">
        <label
          :for="titleSwitchId"
          class="text-xs font-medium text-muted"
        >
          Título
        </label>
        <div class="flex h-8 items-center">
          <USwitch
            :id="titleSwitchId"
            v-model="showTitle"
          />
        </div>
      </div>
      <WorkoutsSettingStepper
        v-model="lineHeight"
        label="Linhas"
        decrease-label="Aproximar as linhas"
        increase-label="Afastar as linhas"
        :setting="LINE_HEIGHT_SETTING"
      />
      <WorkoutsSettingStepper
        v-model="panelWidth"
        label="Largura"
        decrease-label="Estreitar o painel do treino"
        increase-label="Alargar o painel do treino"
        :setting="PANEL_WIDTH_SETTING"
      />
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

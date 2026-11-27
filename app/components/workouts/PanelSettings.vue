<script setup lang="ts">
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
  fontSize: fontSize.value,
  showTitle: showTitle.value,
  lineHeight: lineHeight.value,
  panelWidth: panelWidth.value
}))
const titleSwitchId = useId()

const fit = shallowRef<FontSizeFit | null>(null)

const label = computed(() => fit.value && fontSizeLabelOf(fontSize.value, fit.value.size))
const atSmallest = computed(() => !fit.value || fit.value.size <= WORKOUT_FONT_SIZE_RANGE.min)
const atLargest = computed(() => !fit.value || fit.value.size >= WORKOUT_FONT_SIZE_RANGE.max)

const resizeBy = (steps: number) => {
  if (fit.value) fontSize.value = steppedSize(WORKOUT_FONT_SIZE_RANGE, fit.value.size, steps)
}
</script>

<template>
  <TvPreview
    :workout="shownWorkout"
    :timer="timer"
    playable
    @fit="current => fit = current"
  >
    <template #controls>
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
    </template>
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
  </TvPreview>
</template>

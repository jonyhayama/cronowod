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

const fontSizeLabel = computed(() => fit.value ? fontSizeLabelOf(fit.value.size) : '')
const canShrink = computed(() => !!fit.value && fit.value.size > WORKOUT_FONT_SIZE_RANGE.min)
const canGrow = computed(() => !!fit.value && fit.value.size < WORKOUT_FONT_SIZE_RANGE.max)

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
      <WorkoutsStepper
        label="Texto"
        :value="fontSizeLabel"
        decrease-label="Diminuir texto"
        increase-label="Aumentar texto"
        :can-decrease="canShrink"
        :can-increase="canGrow"
        @step="resizeBy"
      >
        <UButton
          :label="AUTOMATIC_FONT_SIZE_LABEL"
          color="neutral"
          :variant="fontSize === null ? 'solid' : 'outline'"
          :aria-pressed="fontSize === null"
          @click="fontSize = null"
        />
      </WorkoutsStepper>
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

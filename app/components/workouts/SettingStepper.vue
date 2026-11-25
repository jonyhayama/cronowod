<script setup lang="ts">
const props = defineProps<{
  label: string
  decreaseLabel: string
  increaseLabel: string
  setting: SteppedSetting
}>()

const choice = defineModel<number | null>({ required: true })

const labelId = useId()
const value = computed(() => settingValueOf(props.setting, choice.value))

const stepBy = (steps: number) => {
  choice.value = steppedChoiceOf(props.setting, choice.value, steps)
}
</script>

<template>
  <div
    role="group"
    :aria-labelledby="labelId"
    class="flex flex-col gap-1"
  >
    <span
      :id="labelId"
      class="text-xs font-medium text-muted"
    >
      {{ label }}
    </span>
    <div class="flex items-center gap-1">
      <UButton
        icon="i-lucide-minus"
        :aria-label="decreaseLabel"
        color="neutral"
        variant="outline"
        :disabled="value <= setting.range.min"
        @click="stepBy(-1)"
      />
      <span
        class="min-w-10 text-center text-sm tabular-nums"
        aria-live="polite"
      >
        {{ setting.labelOf(value) }}
      </span>
      <UButton
        icon="i-lucide-plus"
        :aria-label="increaseLabel"
        color="neutral"
        variant="outline"
        :disabled="value >= setting.range.max"
        @click="stepBy(1)"
      />
    </div>
  </div>
</template>

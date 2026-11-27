<script setup lang="ts">
const props = defineProps<{
  label: string
  decreaseLabel: string
  increaseLabel: string
  setting: SteppedSetting
}>()

const choice = defineModel<number | null>({ required: true })

const value = computed(() => settingValueOf(props.setting, choice.value))

const stepBy = (steps: number) => {
  choice.value = steppedChoiceOf(props.setting, choice.value, steps)
}
</script>

<template>
  <WorkoutsStepper
    :label="label"
    :value="setting.labelOf(value)"
    :decrease-label="decreaseLabel"
    :increase-label="increaseLabel"
    :can-decrease="value > setting.range.min"
    :can-increase="value < setting.range.max"
    @step="stepBy"
  />
</template>

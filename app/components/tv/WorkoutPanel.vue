<script setup lang="ts">
const props = defineProps<{
  workout: ScreenWorkout
}>()

const adjustedSize = ref<number | null>(null)
const fit = shallowRef<FontSizeFit | null>(null)

const resizeBy = (steps: number) => {
  if (fit.value) adjustedSize.value = steppedSize(WORKOUT_FONT_SIZE_RANGE, fit.value.size, steps)
}

watch([() => props.workout.title, () => props.workout.description, () => props.workout.fontSize], () => {
  adjustedSize.value = null
})
</script>

<template>
  <TimerWorkoutPanel
    :workout="workout"
    :font-size="adjustedSize ?? workout.fontSize ?? null"
    @fit="current => fit = current"
  >
    <UButton
      label="A−"
      aria-label="Diminuir texto"
      color="neutral"
      variant="subtle"
      size="xl"
      @click="resizeBy(-1)"
    />
    <UButton
      label="A+"
      aria-label="Aumentar texto"
      color="neutral"
      variant="subtle"
      size="xl"
      @click="resizeBy(1)"
    />
  </TimerWorkoutPanel>
</template>

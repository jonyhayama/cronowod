<script setup lang="ts">
defineProps<{
  workout: ScreenWorkout
}>()
</script>

<template>
  <p
    v-if="workout.description"
    class="whitespace-pre-wrap text-sm text-muted"
  >
    {{ workout.description }}
  </p>
</template>

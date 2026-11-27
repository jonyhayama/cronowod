<script setup lang="ts">
defineProps<{
  workouts: WorkoutRow[]
}>()

const emit = defineEmits<{
  choose: [workout: WorkoutRow]
}>()
</script>

<template>
  <ul class="flex flex-col gap-2">
    <li
      v-for="workout in workouts"
      :key="workout.id"
    >
      <WorkoutsChoice
        :title="workout.title"
        :description="workout.description"
        :timer="timerOfWorkout(workout)"
        @click="emit('choose', workout)"
      />
    </li>
  </ul>
</template>

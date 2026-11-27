<script setup lang="ts">
const props = defineProps<{
  day: string
  today: string
  workouts: WorkoutRow[]
}>()

const label = computed(() => dayLabelOf(props.day))
</script>

<template>
  <section class="flex flex-col gap-2 py-2">
    <div class="flex items-center justify-between gap-2">
      <WorkoutsDayHeading
        :day="day"
        :today="today"
        :empty="!workouts.length"
      />
      <UButton
        label="Adicionar"
        icon="i-lucide-plus"
        color="neutral"
        variant="ghost"
        size="sm"
        :to="newWorkoutPathOn(day)"
        :aria-label="`Adicionar treino em ${label}`"
      />
    </div>
    <ul
      v-if="workouts.length"
      class="flex flex-col gap-2"
    >
      <WorkoutsCard
        v-for="workout in workouts"
        :key="workout.id"
        :workout="workout"
      />
    </ul>
  </section>
</template>

<script setup lang="ts">
const emit = defineEmits<{
  choose: [workout: WorkoutRow]
  back: []
}>()

const { gymId } = useMembership().current()

const { workouts, loading } = useUnscheduledWorkouts(gymId)
</script>

<template>
  <section class="flex flex-col gap-4">
    <ScreensPickerHeader
      title="Treinos sem data"
      @back="emit('back')"
    />
    <p
      v-if="loading"
      class="text-muted"
    >
      Carregando treinos…
    </p>
    <p
      v-else-if="!workouts.length"
      class="text-sm text-muted"
    >
      Nenhum treino sem data.
    </p>
    <ScreensPickerWorkouts
      v-else
      :workouts="workouts"
      @choose="workout => emit('choose', workout)"
    />
  </section>
</template>

<script setup lang="ts">
const { gymId } = useMembership().current()
const workoutsApi = useWorkouts()
const toast = useToast()

const workouts = shallowRef<WorkoutRow[]>([])
const loading = ref(true)

const sortedWorkouts = computed(() => workouts.value.toSorted((first, second) => first.title.localeCompare(second.title, 'pt-BR')))

onMounted(async () => {
  try {
    workouts.value = await workoutsApi.list(gymId)
  } catch (error) {
    toast.add({ title: errorMessageOf(error), color: 'error' })
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div class="flex flex-col gap-4">
    <div class="flex items-center justify-between gap-2">
      <h1 class="text-2xl font-bold">
        Treinos
      </h1>
      <UButton
        label="Novo treino"
        :to="NEW_WORKOUT_PATH"
      />
    </div>

    <p
      v-if="loading"
      class="text-muted"
    >
      Carregando…
    </p>
    <p
      v-else-if="!sortedWorkouts.length"
      class="text-muted"
    >
      Nenhum treino ainda. Toque em Novo treino para criar o primeiro.
    </p>
    <ul
      v-else
      class="flex flex-col gap-2"
    >
      <WorkoutsCard
        v-for="workout in sortedWorkouts"
        :key="workout.id"
        :workout="workout"
      />
    </ul>
  </div>
</template>

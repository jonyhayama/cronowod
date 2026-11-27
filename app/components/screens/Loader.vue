<script setup lang="ts">
defineProps<{
  busy: boolean
}>()

const emit = defineEmits<{
  load: [timer: TimerConfig, workout: WorkoutRow | null]
}>()

const TIMER_ONLY_TITLE = 'Só cronômetro'

const { gymId } = useMembership().current()
const workoutsApi = useWorkouts()
const toast = useToast()

const workouts = shallowRef<WorkoutRow[]>([])
const loading = ref(true)
const chosen = shallowRef<WorkoutRow | null>()

const sortedWorkouts = computed(() => workouts.value.toSorted((first, second) => first.title.localeCompare(second.title, 'pt-BR')))

const timerOfWorkout = (workout: WorkoutRow) => workout.timer as unknown as TimerConfig

const load = (timer: TimerConfig) => emit('load', timer, chosen.value ?? null)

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
  <section
    v-if="chosen === undefined"
    class="flex flex-col gap-3"
  >
    <h2 class="text-lg font-semibold">
      O que mostrar na TV?
    </h2>
    <UButton
      :label="TIMER_ONLY_TITLE"
      color="neutral"
      variant="outline"
      size="lg"
      block
      @click="chosen = null"
    />
    <p
      v-if="loading"
      class="text-muted"
    >
      Carregando treinos…
    </p>
    <p
      v-else-if="!sortedWorkouts.length"
      class="text-muted"
    >
      Nenhum treino ainda. Crie um em Treinos ou use só o cronômetro.
    </p>
    <ul
      v-else
      class="flex flex-col gap-2"
    >
      <li
        v-for="workout in sortedWorkouts"
        :key="workout.id"
      >
        <WorkoutsChoice
          :title="workout.title"
          :description="workout.description"
          :timer="timerOfWorkout(workout)"
          @click="chosen = workout"
        />
      </li>
    </ul>
  </section>
  <ScreensLoadForm
    v-else
    :workout="chosen"
    :timer="chosen && timerOfWorkout(chosen)"
    :busy="busy"
    @load="load"
    @back="chosen = undefined"
  />
</template>

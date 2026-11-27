<script setup lang="ts">
const emit = defineEmits<{
  choose: [workout: WorkoutRow]
  showWeek: []
  showUnscheduled: []
  showBenchmarks: []
  chooseTimerOnly: []
}>()

const { gymId } = useMembership().current()
const workoutsApi = useWorkouts()
const toast = useToast()

const today = calendarDayOf(new Date())

const workouts = shallowRef<WorkoutRow[]>([])
const loading = ref(true)

onMounted(async () => {
  try {
    workouts.value = await workoutsApi.listScheduledBetween(gymId, today, today)
  } catch (error) {
    toast.add({ title: errorMessageOf(error), color: 'error' })
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <section class="flex flex-col gap-3">
    <h2 class="text-lg font-semibold">
      O que mostrar na TV?
    </h2>
    <h3 class="font-semibold text-primary">
      {{ todayLabelOf(today) }}
    </h3>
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
      Nenhum treino para hoje.
    </p>
    <ScreensPickerWorkouts
      v-else
      :workouts="workouts"
      @choose="workout => emit('choose', workout)"
    />
    <div class="flex flex-col gap-2 pt-2">
      <UButton
        label="Ver outros dias"
        icon="i-lucide-calendar-days"
        color="neutral"
        variant="outline"
        size="lg"
        block
        @click="emit('showWeek')"
      />
      <UButton
        label="Treinos sem data"
        icon="i-lucide-list"
        color="neutral"
        variant="outline"
        size="lg"
        block
        @click="emit('showUnscheduled')"
      />
      <UButton
        label="Benchmarks"
        icon="i-lucide-trophy"
        color="neutral"
        variant="outline"
        size="lg"
        block
        @click="emit('showBenchmarks')"
      />
      <UButton
        label="Só cronômetro"
        icon="i-lucide-timer"
        color="neutral"
        variant="outline"
        size="lg"
        block
        @click="emit('chooseTimerOnly')"
      />
    </div>
  </section>
</template>

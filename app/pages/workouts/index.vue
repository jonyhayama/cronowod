<script setup lang="ts">
const route = useRoute()
const { gymId } = useMembership().current()
const workoutsApi = useWorkouts()
const toast = useToast()

const today = calendarDayOf(new Date())

const weekWorkouts = shallowRef<WorkoutRow[]>([])
const unscheduledWorkouts = shallowRef<WorkoutRow[]>([])
const loadingWeek = ref(true)
const loadingUnscheduled = ref(true)

const weekStart = computed(() => weekStartOf(parseCalendarDay(route.query[WEEK_QUERY]) ?? today))
const weekDays = computed(() => weekDaysOf(weekStart.value).map(day => ({
  day,
  workouts: weekWorkouts.value.filter(workout => workout.scheduled_on === day)
})))
const sortedUnscheduledWorkouts = computed(() => unscheduledWorkouts.value.toSorted((first, second) => first.title.localeCompare(second.title, 'pt-BR')))

const showError = (error: unknown) => toast.add({ title: errorMessageOf(error), color: 'error' })

const loadWeek = async (start: string) => {
  loadingWeek.value = true
  try {
    const workouts = await workoutsApi.listScheduledBetween(gymId, start, addDays(start, DAYS_IN_WEEK - 1))
    if (start === weekStart.value) weekWorkouts.value = workouts
  } catch (error) {
    showError(error)
  } finally {
    if (start === weekStart.value) loadingWeek.value = false
  }
}

const loadUnscheduled = async () => {
  try {
    unscheduledWorkouts.value = await workoutsApi.listUnscheduled(gymId)
  } catch (error) {
    showError(error)
  } finally {
    loadingUnscheduled.value = false
  }
}

watch(weekStart, loadWeek)

onMounted(() => {
  loadWeek(weekStart.value)
  loadUnscheduled()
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

    <WorkoutsWeekNavigation
      :week-start="weekStart"
      :today="today"
    />

    <div
      class="flex flex-col divide-y divide-default transition-opacity"
      :class="{ 'opacity-50': loadingWeek }"
      :aria-busy="loadingWeek"
    >
      <WorkoutsDay
        v-for="{ day, workouts } in weekDays"
        :key="day"
        :day="day"
        :today="today"
        :workouts="workouts"
      />
    </div>

    <section class="flex flex-col gap-2 border-t border-default pt-4">
      <div class="flex items-center justify-between gap-2">
        <h2 class="text-lg font-semibold">
          Sem data
        </h2>
        <UButton
          label="Adicionar"
          icon="i-lucide-plus"
          color="neutral"
          variant="ghost"
          size="sm"
          :to="NEW_WORKOUT_PATH"
          aria-label="Adicionar treino sem data"
        />
      </div>
      <p
        v-if="loadingUnscheduled"
        class="text-muted"
      >
        Carregando…
      </p>
      <p
        v-else-if="!sortedUnscheduledWorkouts.length"
        class="text-sm text-muted"
      >
        Nenhum treino sem data.
      </p>
      <ul
        v-else
        class="flex flex-col gap-2"
      >
        <WorkoutsCard
          v-for="workout in sortedUnscheduledWorkouts"
          :key="workout.id"
          :workout="workout"
        />
      </ul>
    </section>
  </div>
</template>

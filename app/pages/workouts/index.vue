<script setup lang="ts">
const route = useRoute()
const { gymId } = useMembership().current()

const today = calendarDayOf(new Date())

const weekStart = computed(() => weekStartOf(parseCalendarDay(route.query[WEEK_QUERY]) ?? today))
const { days: weekDays, loading: loadingWeek } = useWeekWorkouts(gymId, () => weekStart.value)
const { workouts: unscheduledWorkouts, loading: loadingUnscheduled } = useUnscheduledWorkouts(gymId)

const showWeek = (start: string) => navigateTo(workoutsWeekPathFor(start), { replace: true })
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
      @update:week-start="showWeek"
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
        v-else-if="!unscheduledWorkouts.length"
        class="text-sm text-muted"
      >
        Nenhum treino sem data.
      </p>
      <ul
        v-else
        class="flex flex-col gap-2"
      >
        <WorkoutsCard
          v-for="workout in unscheduledWorkouts"
          :key="workout.id"
          :workout="workout"
        />
      </ul>
    </section>
  </div>
</template>

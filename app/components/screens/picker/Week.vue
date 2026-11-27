<script setup lang="ts">
const emit = defineEmits<{
  choose: [workout: WorkoutRow]
  back: []
}>()

const { gymId } = useMembership().current()

const today = calendarDayOf(new Date())

const weekStart = ref(weekStartOf(today))
const { days, loading } = useWeekWorkouts(gymId, () => weekStart.value)
</script>

<template>
  <section class="flex flex-col gap-4">
    <ScreensPickerHeader
      title="Outros dias"
      @back="emit('back')"
    />
    <WorkoutsWeekNavigation
      v-model:week-start="weekStart"
      :today="today"
    />
    <div
      class="flex flex-col divide-y divide-default transition-opacity"
      :class="{ 'opacity-50': loading }"
      :aria-busy="loading"
    >
      <section
        v-for="{ day, workouts } in days"
        :key="day"
        class="flex flex-col gap-2 py-2"
      >
        <WorkoutsDayHeading
          :day="day"
          :today="today"
          :empty="!workouts.length"
        />
        <ScreensPickerWorkouts
          v-if="workouts.length"
          :workouts="workouts"
          @choose="workout => emit('choose', workout)"
        />
      </section>
    </div>
  </section>
</template>
